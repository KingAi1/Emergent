import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { sendAppointmentReminder } from '@/lib/emailService';
import { v4 as uuidv4 } from 'uuid';

// Get the pathname from the request
function getPathname(request) {
  const url = new URL(request.url);
  return url.pathname.replace('/api/', '');
}

export async function GET(request, context) {
  const pathname = getPathname(request);
  const db = await connectToDatabase();

  try {
    // GET /api/appointments - Get all appointments
    if (pathname === 'appointments') {
      const appointments = await db.collection('appointments')
        .find({})
        .sort({ appointmentDate: 1 })
        .toArray();
      
      return NextResponse.json({ success: true, appointments });
    }

    // GET /api/appointments/confirm/{token} - Confirm appointment
    if (pathname.startsWith('appointments/confirm/')) {
      const token = pathname.split('/').pop();
      
      const appointment = await db.collection('appointments').findOne({
        confirmationToken: token
      });
      
      if (!appointment) {
        return NextResponse.redirect(new URL('/appointment-error', request.url));
      }
      
      await db.collection('appointments').updateOne(
        { id: appointment.id },
        { 
          $set: { 
            status: 'confirmed',
            confirmedAt: new Date()
          }
        }
      );
      
      return NextResponse.redirect(new URL('/appointment-confirmed', request.url));
    }

    // GET /api/appointments/cancel/{token} - Cancel appointment
    if (pathname.startsWith('appointments/cancel/')) {
      const token = pathname.split('/').pop();
      
      const appointment = await db.collection('appointments').findOne({
        cancellationToken: token
      });
      
      if (!appointment) {
        return NextResponse.redirect(new URL('/appointment-error', request.url));
      }
      
      await db.collection('appointments').updateOne(
        { id: appointment.id },
        { 
          $set: { 
            status: 'cancelled',
            cancelledAt: new Date()
          }
        }
      );
      
      return NextResponse.redirect(new URL('/appointment-cancelled', request.url));
    }

    // GET /api/settings - Get settings
    if (pathname === 'settings') {
      let settings = await db.collection('settings').findOne({});
      
      if (!settings) {
        // Create default settings
        settings = {
          id: uuidv4(),
          senderEmail: process.env.FROM_EMAIL || '',
          reminderTemplate: 'Promemoria per il tuo appuntamento del {date} alle {time}.',
          reminderFrequency: 24, // 24 hours before
          createdAt: new Date()
        };
        await db.collection('settings').insertOne(settings);
      }
      
      return NextResponse.json({ success: true, settings });
    }

    // GET /api/check-reminders - Check and send reminders
    if (pathname === 'check-reminders') {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      
      const dayAfter = new Date(tomorrow);
      dayAfter.setDate(dayAfter.getDate() + 1);
      
      const appointmentsToRemind = await db.collection('appointments').find({
        appointmentDate: {
          $gte: tomorrow,
          $lt: dayAfter
        },
        status: 'pending',
        reminderSent: { $ne: true }
      }).toArray();
      
      const results = [];
      
      for (const appointment of appointmentsToRemind) {
        try {
          const confirmationUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/api/appointments/confirm/${appointment.confirmationToken}`;
          const cancellationUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/api/appointments/cancel/${appointment.cancellationToken}`;
          
          await sendAppointmentReminder({
            ...appointment,
            confirmationUrl,
            cancellationUrl
          });
          
          // Mark as reminder sent
          await db.collection('appointments').updateOne(
            { id: appointment.id },
            { 
              $set: { 
                reminderSent: true,
                reminderSentAt: new Date()
              }
            }
          );
          
          results.push({ id: appointment.id, success: true });
        } catch (error) {
          console.error(`Failed to send reminder for appointment ${appointment.id}:`, error);
          results.push({ id: appointment.id, success: false, error: error.message });
        }
      }
      
      return NextResponse.json({ 
        success: true, 
        message: `Processed ${appointmentsToRemind.length} appointments`,
        results 
      });
    }

    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request, context) {
  const pathname = getPathname(request);
  const db = await connectToDatabase();

  try {
    // POST /api/appointments - Create new appointment
    if (pathname === 'appointments') {
      const data = await request.json();
      const { patientName, patientEmail, patientPhone, appointmentDate, appointmentTime, appointmentType } = data;
      
      if (!patientName || !patientEmail || !appointmentDate || !appointmentTime) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
      }
      
      const appointment = {
        id: uuidv4(),
        patientName,
        patientEmail,
        patientPhone: patientPhone || '',
        appointmentDate: new Date(appointmentDate),
        appointmentTime,
        appointmentType: appointmentType || 'Visita generale',
        status: 'pending',
        confirmationToken: uuidv4(),
        cancellationToken: uuidv4(),
        reminderSent: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await db.collection('appointments').insertOne(appointment);
      
      return NextResponse.json({ success: true, appointment });
    }

    // POST /api/send-reminder/{appointmentId} - Send manual reminder
    if (pathname.startsWith('send-reminder/')) {
      const appointmentId = pathname.split('/').pop();
      
      const appointment = await db.collection('appointments').findOne({ id: appointmentId });
      
      if (!appointment) {
        return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
      }
      
      const confirmationUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/api/appointments/confirm/${appointment.confirmationToken}`;
      const cancellationUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/api/appointments/cancel/${appointment.cancellationToken}`;
      
      const result = await sendAppointmentReminder({
        ...appointment,
        confirmationUrl,
        cancellationUrl
      });
      
      // Mark as reminder sent
      await db.collection('appointments').updateOne(
        { id: appointmentId },
        { 
          $set: { 
            reminderSent: true,
            reminderSentAt: new Date()
          }
        }
      );
      
      return NextResponse.json({ success: true, result });
    }

    // POST /api/settings - Update settings
    if (pathname === 'settings') {
      const data = await request.json();
      
      const settings = await db.collection('settings').findOneAndUpdate(
        {},
        { 
          $set: { 
            ...data,
            updatedAt: new Date()
          }
        },
        { upsert: true, returnDocument: 'after' }
      );
      
      return NextResponse.json({ success: true, settings: settings.value });
    }

    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request, context) {
  const pathname = getPathname(request);
  const db = await connectToDatabase();

  try {
    // PUT /api/appointments/{id} - Update appointment
    if (pathname.startsWith('appointments/')) {
      const appointmentId = pathname.split('/').pop();
      const data = await request.json();
      
      // First update the document
      const updateResult = await db.collection('appointments').updateOne(
        { id: appointmentId },
        { 
          $set: { 
            ...data,
            updatedAt: new Date()
          }
        }
      );
      
      if (updateResult.matchedCount === 0) {
        return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
      }
      
      // Then fetch the updated document
      const updatedAppointment = await db.collection('appointments').findOne({ id: appointmentId });
      
      if (!updatedAppointment) {
        return NextResponse.json({ error: 'Appointment not found after update' }, { status: 404 });
      }
      
      return NextResponse.json({ success: true, appointment: updatedAppointment });
    }

    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const pathname = getPathname(request);
  const db = await connectToDatabase();

  try {
    // DELETE /api/appointments/{id} - Delete appointment
    if (pathname.startsWith('appointments/')) {
      const appointmentId = pathname.split('/').pop();
      
      const result = await db.collection('appointments').deleteOne({ id: appointmentId });
      
      if (result.deletedCount === 0) {
        return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
      }
      
      return NextResponse.json({ success: true, message: 'Appointment deleted' });
    }

    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}