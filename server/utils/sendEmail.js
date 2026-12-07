const escapeHtml = (str) =>
  String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

export const sendOTPEmail = async (toEmail, otp, name = 'there') => {
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL?.trim();
  const webhookSecret = process.env.EMAIL_WEBHOOK_SECRET?.trim();

  if (!webhookUrl || !webhookSecret) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`\n [DEV MODE] Verification OTP for ${toEmail}: ${otp} (Valid for 1hr)\n`);
      return true;
    }
    console.error('[Email] Missing EMAIL_WEBHOOK_URL or EMAIL_WEBHOOK_SECRET in production');
    return false;
  }

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
      <h2 style="color: #0D1530; margin-bottom: 8px;">Welcome to Turno!</h2>
      <p style="color: #475569; font-size: 15px;">Hi ${escapeHtml(name)},</p>
      <p style="color: #475569; font-size: 15px;">Use the 6-digit verification code below to continue:</p>
      <div style="margin: 24px 0; text-align: center;">
        <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #FF3366; background-color: #FFF1F2; padding: 12px 28px; border-radius: 8px; border: 1px dashed #FF3366;">
          ${otp}
        </span>
      </div>
      <p style="color: #64748b; font-size: 13px;">If you did not request this, you can safely ignore this email.</p>
      <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 24px 0;" />
      <p style="color: #94a3b8; font-size: 12px; text-align: center;">Turno — Apartment living, without the chore drama.</p>
    </div>
  `;

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        secret: webhookSecret,
        to: toEmail,
        subject: `Your Turno Verification Code: ${otp}`,
        html,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.ok === false) {
      console.error(`[Email] Webhook error (${response.status}):`, data.error || response.statusText);
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[FALLBACK OTP] Code for ${toEmail}: ${otp}`);
      }
      return false;
    }

    console.log(`[Email] OTP sent successfully to ${toEmail}`);
    return true;
  } catch (error) {
    console.error(`[Email] Failed to send email: ${error.message}`);
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[FALLBACK OTP] Code for ${toEmail}: ${otp}`);
    }
    return false;
  }
};
