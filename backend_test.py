#!/usr/bin/env python3
"""
AutoReminder AI Backend Testing Suite
Tests all backend functionality including CRUD operations, email service, and token-based confirmation system.
"""

import requests
import json
import time
import uuid
from datetime import datetime, timedelta
import os

# Configuration
BASE_URL = "http://localhost:3000"
API_BASE = f"{BASE_URL}/api"

class BackendTester:
    def __init__(self):
        self.test_results = []
        self.created_appointments = []
        
    def log_result(self, test_name, success, message, details=None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {test_name}: {message}")
        if details:
            print(f"    Details: {details}")
    
    def test_database_connection(self):
        """Test 1: Database Connection & Collections"""
        print("\n=== Testing Database Connection & Collections ===")
        
        try:
            # Test basic API connectivity by trying to get appointments
            response = requests.get(f"{API_BASE}/appointments", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_result(
                        "Database Connection", 
                        True, 
                        "MongoDB connection successful",
                        f"Response: {data}"
                    )
                    return True
                else:
                    self.log_result(
                        "Database Connection", 
                        False, 
                        "API returned success=false",
                        f"Response: {data}"
                    )
            else:
                self.log_result(
                    "Database Connection", 
                    False, 
                    f"HTTP {response.status_code}",
                    f"Response: {response.text}"
                )
        except Exception as e:
            self.log_result(
                "Database Connection", 
                False, 
                f"Connection failed: {str(e)}"
            )
            return False
        
        return False
    
    def test_appointments_crud(self):
        """Test 2: Appointments CRUD Operations"""
        print("\n=== Testing Appointments CRUD Operations ===")
        
        # Test data
        test_appointment = {
            "patientName": "Marco Rossi",
            "patientEmail": "marco.rossi@example.com",
            "patientPhone": "+39 123 456 7890",
            "appointmentDate": (datetime.now() + timedelta(days=2)).strftime("%Y-%m-%d"),
            "appointmentTime": "14:30",
            "appointmentType": "Visita di controllo"
        }
        
        # Test CREATE (POST /api/appointments)
        try:
            response = requests.post(
                f"{API_BASE}/appointments",
                json=test_appointment,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and data.get('appointment'):
                    appointment_id = data['appointment']['id']
                    self.created_appointments.append(appointment_id)
                    self.log_result(
                        "Create Appointment (POST)", 
                        True, 
                        f"Appointment created with ID: {appointment_id}",
                        f"Appointment data: {data['appointment']}"
                    )
                else:
                    self.log_result(
                        "Create Appointment (POST)", 
                        False, 
                        "API returned success=false",
                        f"Response: {data}"
                    )
                    return False
            else:
                self.log_result(
                    "Create Appointment (POST)", 
                    False, 
                    f"HTTP {response.status_code}",
                    f"Response: {response.text}"
                )
                return False
        except Exception as e:
            self.log_result(
                "Create Appointment (POST)", 
                False, 
                f"Request failed: {str(e)}"
            )
            return False
        
        # Test READ (GET /api/appointments)
        try:
            response = requests.get(f"{API_BASE}/appointments", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'appointments' in data:
                    appointments = data['appointments']
                    found_appointment = any(apt['id'] == appointment_id for apt in appointments)
                    self.log_result(
                        "Get Appointments (GET)", 
                        True, 
                        f"Retrieved {len(appointments)} appointments, created appointment found: {found_appointment}",
                        f"Appointments count: {len(appointments)}"
                    )
                else:
                    self.log_result(
                        "Get Appointments (GET)", 
                        False, 
                        "API returned success=false or missing appointments",
                        f"Response: {data}"
                    )
            else:
                self.log_result(
                    "Get Appointments (GET)", 
                    False, 
                    f"HTTP {response.status_code}",
                    f"Response: {response.text}"
                )
        except Exception as e:
            self.log_result(
                "Get Appointments (GET)", 
                False, 
                f"Request failed: {str(e)}"
            )
        
        # Test UPDATE (PUT /api/appointments/{id}) - Create a fresh appointment for this test
        try:
            # Create a new appointment specifically for PUT testing
            fresh_appointment = {
                "patientName": "PUT Test User",
                "patientEmail": "put.test@example.com",
                "patientPhone": "+39 987 654 3210",
                "appointmentDate": (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d"),
                "appointmentTime": "16:00",
                "appointmentType": "PUT Test"
            }
            
            create_response = requests.post(
                f"{API_BASE}/appointments",
                json=fresh_appointment,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if create_response.status_code != 200:
                self.log_result(
                    "Update Appointment (PUT)", 
                    False, 
                    "Failed to create test appointment for PUT test"
                )
                return False
            
            create_data = create_response.json()
            if not create_data.get('success'):
                self.log_result(
                    "Update Appointment (PUT)", 
                    False, 
                    "Failed to create test appointment for PUT test"
                )
                return False
            
            put_appointment_id = create_data['appointment']['id']
            self.created_appointments.append(put_appointment_id)
            
            update_data = {"status": "confirmed"}
            response = requests.put(
                f"{API_BASE}/appointments/{put_appointment_id}",
                json=update_data,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and data.get('appointment'):
                    updated_status = data['appointment'].get('status')
                    self.log_result(
                        "Update Appointment (PUT)", 
                        updated_status == "confirmed", 
                        f"Appointment status updated to: {updated_status}",
                        f"Updated appointment: {data['appointment']}"
                    )
                else:
                    self.log_result(
                        "Update Appointment (PUT)", 
                        False, 
                        "API returned success=false",
                        f"Response: {data}"
                    )
            else:
                self.log_result(
                    "Update Appointment (PUT)", 
                    False, 
                    f"HTTP {response.status_code}",
                    f"Response: {response.text}"
                )
        except Exception as e:
            self.log_result(
                "Update Appointment (PUT)", 
                False, 
                f"Request failed: {str(e)}"
            )
        
        return True
    
    def test_email_service(self):
        """Test 3: Email Service Integration"""
        print("\n=== Testing Email Service Integration ===")
        
        if not self.created_appointments:
            self.log_result(
                "Email Service Test", 
                False, 
                "No appointments available for email testing"
            )
            return False
        
        appointment_id = self.created_appointments[0]
        
        try:
            # Test manual reminder sending
            response = requests.post(
                f"{API_BASE}/send-reminder/{appointment_id}",
                timeout=30  # Email sending might take longer
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_result(
                        "Email Service (Manual Reminder)", 
                        True, 
                        "Email reminder sent successfully",
                        f"Response: {data}"
                    )
                    return True
                else:
                    self.log_result(
                        "Email Service (Manual Reminder)", 
                        False, 
                        "API returned success=false",
                        f"Response: {data}"
                    )
            else:
                self.log_result(
                    "Email Service (Manual Reminder)", 
                    False, 
                    f"HTTP {response.status_code}",
                    f"Response: {response.text}"
                )
        except Exception as e:
            self.log_result(
                "Email Service (Manual Reminder)", 
                False, 
                f"Request failed: {str(e)}"
            )
        
        return False
    
    def test_token_system(self):
        """Test 4: Token-Based Confirmation/Cancellation System"""
        print("\n=== Testing Token-Based Confirmation/Cancellation System ===")
        
        # Create a new appointment for token testing
        test_appointment = {
            "patientName": "Luigi Bianchi",
            "patientEmail": "luigi.bianchi@example.com",
            "patientPhone": "+39 987 654 3210",
            "appointmentDate": (datetime.now() + timedelta(days=3)).strftime("%Y-%m-%d"),
            "appointmentTime": "10:00",
            "appointmentType": "Visita specialistica"
        }
        
        try:
            # Create appointment to get tokens
            response = requests.post(
                f"{API_BASE}/appointments",
                json=test_appointment,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if response.status_code != 200:
                self.log_result(
                    "Token System Setup", 
                    False, 
                    "Failed to create test appointment for token testing"
                )
                return False
            
            data = response.json()
            if not data.get('success'):
                self.log_result(
                    "Token System Setup", 
                    False, 
                    "Failed to create test appointment for token testing"
                )
                return False
            
            appointment = data['appointment']
            appointment_id = appointment['id']
            confirmation_token = appointment['confirmationToken']
            cancellation_token = appointment['cancellationToken']
            
            self.created_appointments.append(appointment_id)
            
            # Test confirmation token
            try:
                response = requests.get(
                    f"{API_BASE}/appointments/confirm/{confirmation_token}",
                    allow_redirects=False,
                    timeout=10
                )
                
                if response.status_code in [302, 301, 307]:  # Redirect expected
                    redirect_url = response.headers.get('Location', '')
                    if 'appointment-confirmed' in redirect_url:
                        self.log_result(
                            "Token Confirmation System", 
                            True, 
                            "Confirmation token works correctly",
                            f"Redirected to: {redirect_url}"
                        )
                    else:
                        self.log_result(
                            "Token Confirmation System", 
                            False, 
                            "Unexpected redirect URL",
                            f"Redirected to: {redirect_url}"
                        )
                else:
                    self.log_result(
                        "Token Confirmation System", 
                        False, 
                        f"Expected redirect, got HTTP {response.status_code}",
                        f"Response: {response.text}"
                    )
            except Exception as e:
                self.log_result(
                    "Token Confirmation System", 
                    False, 
                    f"Request failed: {str(e)}"
                )
            
            # Create another appointment for cancellation test
            response = requests.post(
                f"{API_BASE}/appointments",
                json=test_appointment,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    appointment = data['appointment']
                    appointment_id = appointment['id']
                    cancellation_token = appointment['cancellationToken']
                    self.created_appointments.append(appointment_id)
                    
                    # Test cancellation token
                    try:
                        response = requests.get(
                            f"{API_BASE}/appointments/cancel/{cancellation_token}",
                            allow_redirects=False,
                            timeout=10
                        )
                        
                        if response.status_code in [302, 301, 307]:  # Redirect expected
                            redirect_url = response.headers.get('Location', '')
                            if 'appointment-cancelled' in redirect_url:
                                self.log_result(
                                    "Token Cancellation System", 
                                    True, 
                                    "Cancellation token works correctly",
                                    f"Redirected to: {redirect_url}"
                                )
                            else:
                                self.log_result(
                                    "Token Cancellation System", 
                                    False, 
                                    "Unexpected redirect URL",
                                    f"Redirected to: {redirect_url}"
                                )
                        else:
                            self.log_result(
                                "Token Cancellation System", 
                                False, 
                                f"Expected redirect, got HTTP {response.status_code}",
                                f"Response: {response.text}"
                            )
                    except Exception as e:
                        self.log_result(
                            "Token Cancellation System", 
                            False, 
                            f"Request failed: {str(e)}"
                        )
            
        except Exception as e:
            self.log_result(
                "Token System", 
                False, 
                f"Token system test failed: {str(e)}"
            )
        
        return True
    
    def test_automated_reminders(self):
        """Test 5: Automated Reminder System"""
        print("\n=== Testing Automated Reminder System ===")
        
        try:
            response = requests.get(f"{API_BASE}/check-reminders", timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    message = data.get('message', '')
                    results = data.get('results', [])
                    self.log_result(
                        "Automated Reminder System", 
                        True, 
                        f"Reminder check completed: {message}",
                        f"Results: {results}"
                    )
                    return True
                else:
                    self.log_result(
                        "Automated Reminder System", 
                        False, 
                        "API returned success=false",
                        f"Response: {data}"
                    )
            else:
                self.log_result(
                    "Automated Reminder System", 
                    False, 
                    f"HTTP {response.status_code}",
                    f"Response: {response.text}"
                )
        except Exception as e:
            self.log_result(
                "Automated Reminder System", 
                False, 
                f"Request failed: {str(e)}"
            )
        
        return False
    
    def test_settings_management(self):
        """Test 6: Settings Management"""
        print("\n=== Testing Settings Management ===")
        
        # Test GET settings
        try:
            response = requests.get(f"{API_BASE}/settings", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and data.get('settings'):
                    settings = data['settings']
                    self.log_result(
                        "Get Settings", 
                        True, 
                        "Settings retrieved successfully",
                        f"Settings: {settings}"
                    )
                else:
                    self.log_result(
                        "Get Settings", 
                        False, 
                        "API returned success=false or missing settings",
                        f"Response: {data}"
                    )
                    return False
            else:
                self.log_result(
                    "Get Settings", 
                    False, 
                    f"HTTP {response.status_code}",
                    f"Response: {response.text}"
                )
                return False
        except Exception as e:
            self.log_result(
                "Get Settings", 
                False, 
                f"Request failed: {str(e)}"
            )
            return False
        
        # Test POST settings (update)
        try:
            update_settings = {
                "reminderTemplate": "Test reminder template updated",
                "reminderFrequency": 48
            }
            
            response = requests.post(
                f"{API_BASE}/settings",
                json=update_settings,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_result(
                        "Update Settings", 
                        True, 
                        "Settings updated successfully",
                        f"Updated settings: {data.get('settings')}"
                    )
                    return True
                else:
                    self.log_result(
                        "Update Settings", 
                        False, 
                        "API returned success=false",
                        f"Response: {data}"
                    )
            else:
                self.log_result(
                    "Update Settings", 
                    False, 
                    f"HTTP {response.status_code}",
                    f"Response: {response.text}"
                )
        except Exception as e:
            self.log_result(
                "Update Settings", 
                False, 
                f"Request failed: {str(e)}"
            )
        
        return False
    
    def test_error_handling(self):
        """Test 7: Error Handling"""
        print("\n=== Testing Error Handling ===")
        
        # Test invalid token
        try:
            fake_token = str(uuid.uuid4())
            response = requests.get(
                f"{API_BASE}/appointments/confirm/{fake_token}",
                allow_redirects=False,
                timeout=10
            )
            
            if response.status_code in [302, 301, 307]:
                redirect_url = response.headers.get('Location', '')
                if 'appointment-error' in redirect_url:
                    self.log_result(
                        "Invalid Token Handling", 
                        True, 
                        "Invalid token correctly handled",
                        f"Redirected to error page: {redirect_url}"
                    )
                else:
                    self.log_result(
                        "Invalid Token Handling", 
                        False, 
                        "Invalid token not handled correctly",
                        f"Redirected to: {redirect_url}"
                    )
            else:
                self.log_result(
                    "Invalid Token Handling", 
                    False, 
                    f"Expected redirect, got HTTP {response.status_code}"
                )
        except Exception as e:
            self.log_result(
                "Invalid Token Handling", 
                False, 
                f"Request failed: {str(e)}"
            )
        
        # Test missing required fields
        try:
            incomplete_appointment = {
                "patientName": "Test User"
                # Missing required fields
            }
            
            response = requests.post(
                f"{API_BASE}/appointments",
                json=incomplete_appointment,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if response.status_code == 400:
                self.log_result(
                    "Missing Fields Validation", 
                    True, 
                    "Missing required fields correctly rejected",
                    f"Response: {response.text}"
                )
            else:
                self.log_result(
                    "Missing Fields Validation", 
                    False, 
                    f"Expected HTTP 400, got {response.status_code}",
                    f"Response: {response.text}"
                )
        except Exception as e:
            self.log_result(
                "Missing Fields Validation", 
                False, 
                f"Request failed: {str(e)}"
            )
    
    def cleanup_test_data(self):
        """Clean up test appointments"""
        print("\n=== Cleaning Up Test Data ===")
        
        for appointment_id in self.created_appointments:
            try:
                response = requests.delete(f"{API_BASE}/appointments/{appointment_id}", timeout=10)
                if response.status_code == 200:
                    print(f"✅ Deleted test appointment: {appointment_id}")
                else:
                    print(f"⚠️  Failed to delete appointment {appointment_id}: HTTP {response.status_code}")
            except Exception as e:
                print(f"⚠️  Error deleting appointment {appointment_id}: {str(e)}")
    
    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting AutoReminder AI Backend Testing Suite")
        print(f"📍 Testing against: {BASE_URL}")
        print("=" * 60)
        
        # Run tests in order
        tests = [
            self.test_database_connection,
            self.test_appointments_crud,
            self.test_email_service,
            self.test_token_system,
            self.test_automated_reminders,
            self.test_settings_management,
            self.test_error_handling
        ]
        
        for test in tests:
            try:
                test()
                time.sleep(1)  # Brief pause between tests
            except Exception as e:
                print(f"❌ Test {test.__name__} crashed: {str(e)}")
        
        # Cleanup
        self.cleanup_test_data()
        
        # Summary
        self.print_summary()
    
    def print_summary(self):
        """Print test summary"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results if result['success'])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total*100):.1f}%" if total > 0 else "0%")
        
        print("\n📋 DETAILED RESULTS:")
        for result in self.test_results:
            status = "✅ PASS" if result['success'] else "❌ FAIL"
            print(f"{status} - {result['test']}: {result['message']}")
        
        # Critical issues
        critical_failures = [r for r in self.test_results if not r['success'] and 
                           any(keyword in r['test'].lower() for keyword in 
                               ['database', 'crud', 'email', 'token'])]
        
        if critical_failures:
            print(f"\n🚨 CRITICAL ISSUES FOUND ({len(critical_failures)}):")
            for failure in critical_failures:
                print(f"   ❌ {failure['test']}: {failure['message']}")
        
        print("\n" + "=" * 60)

if __name__ == "__main__":
    tester = BackendTester()
    tester.run_all_tests()