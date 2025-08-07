'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Mail, Phone, User, Plus, Send, Settings, CheckCircle, XCircle, Clock3 } from 'lucide-react';
import { toast } from 'sonner';

export default function AutoReminderAI() {
  const [appointments, setAppointments] = useState([]);
  const [settings, setSettings] = useState({
    senderEmail: '',
    reminderTemplate: '',
    reminderFrequency: 24
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  // New appointment form state
  const [newAppointment, setNewAppointment] = useState({
    patientName: '',
    patientEmail: '',
    patientPhone: '',
    appointmentDate: '',
    appointmentTime: '',
    appointmentType: 'Visita generale'
  });

  // Load appointments and settings
  useEffect(() => {
    loadAppointments();
    loadSettings();
  }, []);

  const loadAppointments = async () => {
    try {
      const response = await fetch('/api/appointments');
      const data = await response.json();
      if (data.success) {
        setAppointments(data.appointments);
      }
    } catch (error) {
      console.error('Error loading appointments:', error);
      toast.error('Errore nel caricamento degli appuntamenti');
    }
  };

  const loadSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      const data = await response.json();
      if (data.success) {
        setSettings(data.settings);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAppointment)
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Appuntamento creato con successo!');
        setNewAppointment({
          patientName: '',
          patientEmail: '',
          patientPhone: '',
          appointmentDate: '',
          appointmentTime: '',
          appointmentType: 'Visita generale'
        });
        loadAppointments();
        setActiveTab('dashboard');
      } else {
        toast.error(data.error || 'Errore nella creazione dell\'appuntamento');
      }
    } catch (error) {
      console.error('Error creating appointment:', error);
      toast.error('Errore nella creazione dell\'appuntamento');
    } finally {
      setLoading(false);
    }
  };

  const handleSendManualReminder = async (appointmentId) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/send-reminder/${appointmentId}`, {
        method: 'POST'
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Promemoria inviato con successo!');
        loadAppointments();
      } else {
        toast.error(data.error || 'Errore nell\'invio del promemoria');
      }
    } catch (error) {
      console.error('Error sending reminder:', error);
      toast.error('Errore nell\'invio del promemoria');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Impostazioni salvate con successo!');
      } else {
        toast.error(data.error || 'Errore nel salvataggio delle impostazioni');
      }
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error('Errore nel salvataggio delle impostazioni');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckReminders = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/check-reminders');
      const data = await response.json();

      if (data.success) {
        toast.success(`${data.message} - Promemoria inviati!`);
        loadAppointments();
      } else {
        toast.error('Errore nel controllo dei promemoria');
      }
    } catch (error) {
      console.error('Error checking reminders:', error);
      toast.error('Errore nel controllo dei promemoria');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Confermato</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Cancellato</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock3 className="w-3 h-3 mr-1" />In Attesa</Badge>;
    }
  };

  const getStatusStats = () => {
    const total = appointments.length;
    const confirmed = appointments.filter(apt => apt.status === 'confirmed').length;
    const cancelled = appointments.filter(apt => apt.status === 'cancelled').length;
    const pending = appointments.filter(apt => apt.status === 'pending').length;
    
    return { total, confirmed, cancelled, pending };
  };

  const stats = getStatusStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            🏥 AutoReminder AI
          </h1>
          <p className="text-lg text-gray-600">Sistema intelligente di gestione appuntamenti medici</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100">Totali</p>
                  <p className="text-3xl font-bold">{stats.total}</p>
                </div>
                <Calendar className="h-8 w-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100">Confermati</p>
                  <p className="text-3xl font-bold">{stats.confirmed}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100">In Attesa</p>
                  <p className="text-3xl font-bold">{stats.pending}</p>
                </div>
                <Clock3 className="h-8 w-8 text-yellow-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-red-500 to-red-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-100">Cancellati</p>
                  <p className="text-3xl font-bold">{stats.cancelled}</p>
                </div>
                <XCircle className="h-8 w-8 text-red-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-400 mx-auto">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="new-appointment" className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Nuovo Appuntamento
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Impostazioni
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Gestione Appuntamenti</h2>
              <Button onClick={handleCheckReminders} disabled={loading} className="bg-gradient-to-r from-blue-600 to-purple-600">
                <Send className="w-4 h-4 mr-2" />
                Controlla e Invia Promemoria
              </Button>
            </div>

            <div className="grid gap-4">
              {appointments.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">Nessun appuntamento</h3>
                    <p className="text-gray-500">Inizia creando il tuo primo appuntamento!</p>
                  </CardContent>
                </Card>
              ) : (
                appointments.map((appointment) => (
                  <Card key={appointment.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-3">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-gray-500" />
                              <span className="font-semibold text-lg">{appointment.patientName}</span>
                            </div>
                            {getStatusBadge(appointment.status)}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-blue-500" />
                              <span>{new Date(appointment.appointmentDate).toLocaleDateString('it-IT')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-green-500" />
                              <span>{appointment.appointmentTime}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-purple-500" />
                              <span>{appointment.patientEmail}</span>
                            </div>
                          </div>

                          <div className="mt-2">
                            <span className="text-sm text-gray-600">Tipo: </span>
                            <span className="text-sm font-medium">{appointment.appointmentType}</span>
                            {appointment.patientPhone && (
                              <>
                                <span className="text-gray-300 mx-2">•</span>
                                <Phone className="w-4 h-4 inline text-gray-500" />
                                <span className="text-sm ml-1">{appointment.patientPhone}</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          {appointment.status === 'pending' && (
                            <Button 
                              onClick={() => handleSendManualReminder(appointment.id)}
                              disabled={loading}
                              size="sm"
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              <Send className="w-4 h-4 mr-1" />
                              Invia Promemoria
                            </Button>
                          )}
                          {appointment.reminderSent && (
                            <Badge variant="outline" className="text-xs">
                              Promemoria Inviato
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* New Appointment Tab */}
          <TabsContent value="new-appointment">
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Nuovo Appuntamento
                </CardTitle>
                <CardDescription>
                  Compila tutti i campi per creare un nuovo appuntamento
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateAppointment} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="patientName">Nome Paziente *</Label>
                      <Input
                        id="patientName"
                        value={newAppointment.patientName}
                        onChange={(e) => setNewAppointment({...newAppointment, patientName: e.target.value})}
                        placeholder="Mario Rossi"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="patientEmail">Email *</Label>
                      <Input
                        id="patientEmail"
                        type="email"
                        value={newAppointment.patientEmail}
                        onChange={(e) => setNewAppointment({...newAppointment, patientEmail: e.target.value})}
                        placeholder="mario.rossi@email.com"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="patientPhone">Telefono</Label>
                      <Input
                        id="patientPhone"
                        type="tel"
                        value={newAppointment.patientPhone}
                        onChange={(e) => setNewAppointment({...newAppointment, patientPhone: e.target.value})}
                        placeholder="+39 123 456 7890"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="appointmentType">Tipo Appuntamento</Label>
                      <Select
                        value={newAppointment.appointmentType}
                        onValueChange={(value) => setNewAppointment({...newAppointment, appointmentType: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Visita generale">Visita generale</SelectItem>
                          <SelectItem value="Controllo">Controllo</SelectItem>
                          <SelectItem value="Consulenza">Consulenza</SelectItem>
                          <SelectItem value="Terapia">Terapia</SelectItem>
                          <SelectItem value="Esame specialistico">Esame specialistico</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="appointmentDate">Data Appuntamento *</Label>
                      <Input
                        id="appointmentDate"
                        type="date"
                        value={newAppointment.appointmentDate}
                        onChange={(e) => setNewAppointment({...newAppointment, appointmentDate: e.target.value})}
                        required
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="appointmentTime">Orario *</Label>
                      <Input
                        id="appointmentTime"
                        type="time"
                        value={newAppointment.appointmentTime}
                        onChange={(e) => setNewAppointment({...newAppointment, appointmentTime: e.target.value})}
                        required
                      />
                    </div>
                  </div>

                  <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-blue-600 to-purple-600">
                    {loading ? 'Creazione in corso...' : 'Crea Appuntamento'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Impostazioni Sistema
                </CardTitle>
                <CardDescription>
                  Configura le impostazioni per l'invio automatico dei promemoria
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdateSettings} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="senderEmail">Email Mittente</Label>
                    <Input
                      id="senderEmail"
                      type="email"
                      value={settings.senderEmail}
                      onChange={(e) => setSettings({...settings, senderEmail: e.target.value})}
                      placeholder="studio@esempio.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reminderFrequency">Frequenza Promemoria (ore prima dell'appuntamento)</Label>
                    <Select
                      value={settings.reminderFrequency?.toString()}
                      onValueChange={(value) => setSettings({...settings, reminderFrequency: parseInt(value)})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="6">6 ore prima</SelectItem>
                        <SelectItem value="12">12 ore prima</SelectItem>
                        <SelectItem value="24">24 ore prima</SelectItem>
                        <SelectItem value="48">48 ore prima</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reminderTemplate">Template Promemoria Personalizzato</Label>
                    <Textarea
                      id="reminderTemplate"
                      value={settings.reminderTemplate}
                      onChange={(e) => setSettings({...settings, reminderTemplate: e.target.value})}
                      placeholder="Gentile paziente, le ricordiamo il suo appuntamento del {date} alle {time}..."
                      rows={4}
                    />
                    <p className="text-sm text-gray-500">
                      Usa {'{date}'} per la data e {'{time}'} per l'orario dell'appuntamento
                    </p>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-2">ℹ️ Informazioni Sistema</h4>
                    <div className="text-sm text-blue-700 space-y-1">
                      <p><strong>Email configurata:</strong> {process.env.SMTP_USER || 'Non configurata'}</p>
                      <p><strong>Controllo automatico:</strong> Ogni giorno alle 09:00</p>
                      <p><strong>Database:</strong> MongoDB locale connesso</p>
                    </div>
                  </div>

                  <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-green-600 to-blue-600">
                    {loading ? 'Salvataggio...' : 'Salva Impostazioni'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}