import nodemailer from 'nodemailer';

// Create transporter for Gmail SMTP
export const emailTransporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  pool: true,
  maxMessages: Infinity,
  maxConnections: 5,
});

// Generate appointment reminder email template
export function generateAppointmentReminderEmail({ 
  recipientName, 
  appointmentDate, 
  appointmentTime, 
  appointmentType,
  confirmationUrl,
  cancellationUrl
}) {
  return `
    <!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
    <html xmlns="http://www.w3.org/1999/xhtml">
    <head>
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>Promemoria Appuntamento - AutoReminder AI</title>
        <style type="text/css">
            body { width: 100% !important; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; margin: 0; padding: 0; font-family: Arial, sans-serif; }
            .email-container {
                max-width: 600px;
                margin: 0 auto;
                background-color: #ffffff;
                border: 1px solid #dddddd;
                border-radius: 8px;
            }
            .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                padding: 30px 20px;
                text-align: center;
                border-radius: 8px 8px 0 0;
            }
            .header h1 {
                color: #ffffff;
                font-size: 28px;
                font-weight: 600;
                margin: 0;
            }
            .content {
                padding: 40px 30px;
                color: #333333;
                line-height: 1.6;
            }
            .appointment-card {
                background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
                padding: 25px;
                border-radius: 10px;
                margin: 20px 0;
                border-left: 4px solid #667eea;
            }
            .button-container {
                text-align: center;
                padding: 30px 0;
            }
            .btn {
                display: inline-block;
                padding: 15px 30px;
                margin: 0 10px;
                text-decoration: none;
                border-radius: 25px;
                font-size: 16px;
                font-weight: bold;
                text-align: center;
                color: #ffffff;
                transition: all 0.3s ease;
            }
            .btn-confirm {
                background: linear-gradient(135deg, #4CAF50, #45a049);
                box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
            }
            .btn-cancel {
                background: linear-gradient(135deg, #f44336, #d32f2f);
                box-shadow: 0 4px 15px rgba(244, 67, 54, 0.3);
            }
            .footer {
                background-color: #f8f9fa;
                padding: 20px;
                text-align: center;
                font-size: 14px;
                color: #666666;
                border-radius: 0 0 8px 8px;
            }
            @media only screen and (max-width: 480px) {
                .email-container { width: 100% !important; margin: 0 !important; border-radius: 0 !important; }
                .content { padding: 20px !important; }
                .btn { display: block !important; width: 80% !important; margin: 10px auto !important; }
            }
        </style>
    </head>
    <body>
        <div style="background-color: #f4f4f4; padding: 20px 0;">
            <div class="email-container">
                <div class="header">
                    <h1>🏥 AutoReminder AI</h1>
                    <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px;">Promemoria Appuntamento</p>
                </div>
                
                <div class="content">
                    <h2 style="color: #333; margin-bottom: 20px;">Ciao ${recipientName},</h2>
                    
                    <p>Questo è un promemoria per il tuo prossimo appuntamento:</p>
                    
                    <div class="appointment-card">
                        <h3 style="margin: 0 0 15px 0; color: #333;">📅 Dettagli Appuntamento</h3>
                        <p style="margin: 5px 0;"><strong>Data:</strong> ${appointmentDate}</p>
                        <p style="margin: 5px 0;"><strong>Ora:</strong> ${appointmentTime}</p>
                        <p style="margin: 5px 0;"><strong>Tipo:</strong> ${appointmentType}</p>
                    </div>
                    
                    <p><strong>Ti preghiamo di confermare la tua presenza cliccando uno dei pulsanti qui sotto:</strong></p>
                </div>
                
                <div class="button-container">
                    <a href="${confirmationUrl}" class="btn btn-confirm">
                        ✅ CONFERMA APPUNTAMENTO
                    </a>
                    
                    <a href="${cancellationUrl}" class="btn btn-cancel">
                        ❌ CANCELLA APPUNTAMENTO
                    </a>
                </div>
                
                <div class="content">
                    <div style="background-color: #fff3cd; border: 1px solid #ffeeba; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <h4 style="color: #856404; margin: 0 0 10px 0;">📋 Note Importanti:</h4>
                        <ul style="color: #856404; margin: 0; padding-left: 20px;">
                            <li>Presentarsi 10 minuti prima dell'orario previsto</li>
                            <li>In caso di ripensamenti, cancella e prenota un nuovo appuntamento</li>
                            <li>Per domande, contattaci direttamente</li>
                        </ul>
                    </div>
                    
                    <p style="font-size: 12px; color: #666;">
                        Se i pulsanti non funzionano, copia e incolla questi link:<br/>
                        <strong>Conferma:</strong> ${confirmationUrl}<br/>
                        <strong>Cancella:</strong> ${cancellationUrl}
                    </p>
                </div>
                
                <div class="footer">
                    <p><strong>AutoReminder AI</strong></p>
                    <p>Sistema di gestione appuntamenti automatizzato</p>
                    <p>© ${new Date().getFullYear()} Tutti i diritti riservati</p>
                </div>
            </div>
        </div>
    </body>
    </html>
  `;
}

// Send email function
export async function sendAppointmentReminder(appointmentData) {
  try {
    const { confirmationUrl, cancellationUrl, ...appointment } = appointmentData;
    
    const htmlContent = generateAppointmentReminderEmail({
      recipientName: appointment.patientName,
      appointmentDate: new Date(appointment.appointmentDate).toLocaleDateString('it-IT', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      appointmentTime: appointment.appointmentTime,
      appointmentType: appointment.appointmentType,
      confirmationUrl,
      cancellationUrl
    });
    
    const mailOptions = {
      from: {
        name: 'AutoReminder AI',
        address: process.env.FROM_EMAIL
      },
      to: appointment.patientEmail,
      subject: `Promemoria Appuntamento - ${appointment.appointmentDate}`,
      html: htmlContent,
      replyTo: process.env.FROM_EMAIL,
    };

    const result = await emailTransporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error(`Failed to send email: ${error.message}`);
  }
}