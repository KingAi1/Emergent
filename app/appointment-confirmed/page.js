import { CheckCircle, Calendar, Home } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AppointmentConfirmed() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              Appuntamento Confermato!
            </h1>
            <p className="text-gray-600">
              Grazie per aver confermato il tuo appuntamento. Ti aspettiamo all'orario stabilito.
            </p>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-center gap-2 text-green-700">
              <Calendar className="w-4 h-4" />
              <span className="font-medium">Conferma ricevuta con successo</span>
            </div>
            <p className="text-sm text-green-600 mt-2">
              Ti invieremo una notifica di promemoria il giorno dell'appuntamento.
            </p>
          </div>

          <div className="space-y-3 text-sm text-gray-600">
            <p><strong>Ricorda:</strong></p>
            <ul className="list-disc list-inside text-left space-y-1">
              <li>Presenta 10 minuti prima dell'orario</li>
              <li>Porta un documento di identità</li>
              <li>In caso di impedimento, contattaci per tempo</li>
            </ul>
          </div>

          <Link href="/" className="mt-8 inline-block">
            <Button className="w-full bg-gradient-to-r from-green-600 to-blue-600">
              <Home className="w-4 h-4 mr-2" />
              Torna alla Dashboard
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}