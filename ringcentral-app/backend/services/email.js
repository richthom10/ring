import { Resend } from 'resend';
import dotenv from 'dotenv';

dotenv.config();

export async function sendOTPEmail(email, otp) {
  const resend = new Resend(process.env.RESEND_API_KEY);

  const { data, error } = await resend.emails.send({
    from: `RingCentral <${process.env.EMAIL_FROM}>`,
    to: [email],
    subject: 'Your RingCentral Voicemail Portal Verification Code',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:40px 20px;">
            <tr>
              <td align="center">
                <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
                  <tr>
                    <td style="padding:32px 40px 24px;border-bottom:1px solid #f0f0f0;">
                      <span style="font-size:22px;font-weight:700;">
                        <span style="color:#FF6D00;">Ring</span><span style="color:#1565C0;">Central</span>
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:40px;">
                      <div style="text-align:center;margin-bottom:32px;">
                        <div style="width:64px;height:64px;background:#EFF6FF;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;margin-bottom:20px;">
                          <span style="font-size:28px;">🔒</span>
                        </div>
                        <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#111827;">Security Verification</h1>
                        <p style="margin:0;color:#6b7280;font-size:15px;">Your one-time verification code for the voicemail portal</p>
                      </div>
                      <div style="background:#F8FAFF;border:2px dashed #BFDBFE;border-radius:12px;padding:28px;text-align:center;margin-bottom:28px;">
                        <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#6b7280;letter-spacing:0.1em;text-transform:uppercase;">Your Verification Code</p>
                        <div style="font-size:48px;font-weight:800;letter-spacing:12px;color:#1565C0;font-family:'Courier New',monospace;">${otp}</div>
                      </div>
                      <div style="background:#FFF7ED;border-left:4px solid #FF6D00;border-radius:4px;padding:14px 16px;margin-bottom:24px;">
                        <p style="margin:0;font-size:13px;color:#92400e;">
                          ⏱ This code expires in <strong>10 minutes</strong>. Do not share it with anyone.
                        </p>
                      </div>
                      <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
                        If you didn't request this, you can safely ignore this email.
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:20px 40px;background:#f9fafb;border-top:1px solid #f0f0f0;text-align:center;">
                      <p style="margin:0;font-size:12px;color:#9ca3af;">Protected by industry-standard 256-bit SSL encryption.</p>
                      <p style="margin:4px 0 0;font-size:12px;color:#9ca3af;">© 2026 RingCentral, Inc.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `,
  });

  if (error) {
    throw new Error(`Failed to send email: ${error.message}`);
  }

  return data;
}