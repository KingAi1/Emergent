import { XCircle, Calendar, Home, Phone } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AppointmentCancelled() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              Appuntamento Cancellato
            </h1>
            <p className="text-gray-600">
              Il tuo appuntamento è stato cancellato con successo.
            </p>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-center gap-2 text-red-700">
              <Calendar className="w-4 h-4" />
              <span className="font-medium">Cancellazione registrata</span>
            </div>
            <p className="text-sm text-red-600 mt-2">
              La tua cancellazione è stata registrata nel sistema.
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 text-blue-700 mb-2">
              <Phone className="w-4 h-4" />
              <span className="font-medium">Serve aiuto?</span>
            </div>
            <p className="text-sm text-blue-600">
              Se desideri prenotare un nuovo appuntamento o hai domande, non esitare a contattarci.
            </p>
          </div>

          <div className="space-y-3 text-sm text-gray-600">
            <p><strong>Nota:</strong></p>
            <ul className="list-disc list-inside text-left space-y-1">
              <li>Puoi prenotare un nuovo appuntamento in qualsiasi momento</li>
              <li>Per urgenze, contattaci direttamente</li>
              <li>Il posto sarà reso disponibile per altri pazienti</li>
            </ul>
          </div>

          <Link href="/" className="mt-8 inline-block">
            <Button className="w-full bg-gradient-to-r from-red-600 to-orange-600">
              <Home className="w-4 h-4 mr-2" />
              Torna alla Dashboard
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}