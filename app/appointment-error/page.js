import { AlertTriangle, Home, Mail } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AppointmentError() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-red-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-yellow-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              Link Non Valido
            </h1>
            <p className="text-gray-600">
              Il link che hai utilizzato non è più valido o è scaduto.
            </p>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-yellow-700">
              <strong>Possibili cause:</strong>
            </p>
            <ul className="list-disc list-inside text-left text-sm text-yellow-600 mt-2 space-y-1">
              <li>Il link è scaduto</li>
              <li>L'appuntamento è già stato confermato o cancellato</li>
              <li>Si è verificato un errore nel sistema</li>
            </ul>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 text-blue-700 mb-2">
              <Mail className="w-4 h-4" />
              <span className="font-medium">Cosa fare?</span>
            </div>
            <p className="text-sm text-blue-600">
              Ti consigliamo di contattare direttamente lo studio per confermare o modificare il tuo appuntamento.
            </p>
          </div>

          <div className="space-y-4">
            <Link href="/" className="inline-block w-full">
              <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600">
                <Home className="w-4 h-4 mr-2" />
                Vai alla Dashboard
              </Button>
            </Link>
            
            <p className="text-xs text-gray-500">
              Se il problema persiste, contatta l'assistenza tecnica.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}