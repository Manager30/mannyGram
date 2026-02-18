// src/lib/email.ts
// Fixed for Next.js webpack - nodemailer requires require() not import

let nodemailer: any = null

function getNodemailer() {
  if (!nodemailer) {
    try {
      // Use require() to avoid webpack ESM issues
      nodemailer = require('nodemailer')
    } catch (e) {
      console.error('[Email] nodemailer not installed:', e)
      return null
    }
  }
  return nodemailer
}

function createTransporter() {
  const nm = getNodemailer()
  if (!nm) return null

  const user = process.env.SMTP_USER || process.env.EMAIL_USER
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS

  if (!user || !pass) {
    console.log('[Email] No SMTP credentials in .env - emails disabled')
    return null
  }

  return nm.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: { user, pass },
    tls: { rejectUnauthorized: false }
  })
}

export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  try {
    const transporter = createTransporter()
    if (!transporter) return

    await transporter.sendMail({
      from: `"Mannygram" <${process.env.SMTP_USER}>`,
      to,
      subject: 'Welcome to Mannygram! 🎉',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0a0a0a;color:white;padding:40px;border-radius:16px;">
          <h1 style="font-size:32px;background:linear-gradient(135deg,#a855f7,#ec4899);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:8px;">
            Welcome to Mannygram! ✨
          </h1>
          <p style="color:#9ca3af;font-size:16px;margin-bottom:24px;">
            Hey <strong style="color:white">${name}</strong>, your account is ready!
          </p>
          <div style="background:#1a1a1a;border:1px solid #333;border-radius:12px;padding:24px;margin-bottom:32px;">
            <p style="color:#e5e7eb;margin:0 0 12px;font-weight:bold;">Get started:</p>
            <ul style="color:#9ca3af;line-height:2;margin:0;padding-left:20px;">
              <li>📸 Share posts and stories</li>
              <li>🤝 Follow people you know</li>
              <li>💬 Send direct messages</li>
              <li>🎥 Create and watch Reels</li>
              <li>🌍 Explore trending topics</li>
            </ul>
          </div>
          <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}"
             style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#ec4899);color:white;padding:14px 32px;border-radius:50px;text-decoration:none;font-weight:bold;font-size:16px;">
            Open Mannygram →
          </a>
          <p style="color:#4b5563;margin-top:32px;font-size:12px;">© 2026 Mannygram. You're receiving this because you created an account.</p>
        </div>
      `
    })
    console.log(`[Email] ✅ Welcome email sent to ${to}`)
  } catch (error: any) {
    // NEVER crash signup due to email failure
    console.error(`[Email] ⚠️ Failed to send welcome email to ${to}:`, error.message)
  }
}

export async function sendPasswordResetEmail(to: string, resetToken: string): Promise<void> {
  try {
    const transporter = createTransporter()
    if (!transporter) return

    const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`

    await transporter.sendMail({
      from: `"Mannygram" <${process.env.SMTP_USER}>`,
      to,
      subject: 'Reset your Mannygram password 🔐',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0a0a0a;color:white;padding:40px;border-radius:16px;">
          <h1 style="color:white;font-size:28px;margin-bottom:8px;">Reset your password</h1>
          <p style="color:#9ca3af;margin-bottom:24px;">Someone requested a password reset for your Mannygram account. Click below to reset it.</p>
          <a href="${resetUrl}"
             style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#ec4899);color:white;padding:14px 32px;border-radius:50px;text-decoration:none;font-weight:bold;font-size:16px;margin-bottom:24px;">
            Reset Password →
          </a>
          <p style="color:#6b7280;font-size:14px;">This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>
          <p style="color:#4b5563;margin-top:24px;font-size:12px;">© 2026 Mannygram</p>
        </div>
      `
    })
    console.log(`[Email] ✅ Password reset email sent to ${to}`)
  } catch (error: any) {
    console.error(`[Email] ⚠️ Failed to send reset email to ${to}:`, error.message)
  }
}

export async function sendFollowNotificationEmail(to: string, followerName: string): Promise<void> {
  try {
    const transporter = createTransporter()
    if (!transporter) return

    await transporter.sendMail({
      from: `"Mannygram" <${process.env.SMTP_USER}>`,
      to,
      subject: `${followerName} started following you on Mannygram`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0a0a0a;color:white;padding:40px;border-radius:16px;">
          <h2 style="color:white;">You have a new follower! 🎉</h2>
          <p style="color:#9ca3af;font-size:16px;"><strong style="color:white">${followerName}</strong> started following you on Mannygram.</p>
          <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}"
             style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#ec4899);color:white;padding:12px 24px;border-radius:50px;text-decoration:none;font-weight:bold;margin-top:20px;">
            View Profile →
          </a>
        </div>
      `
    })
  } catch (error: any) {
    console.error('[Email] Follow notification failed:', error.message)
  }
}
