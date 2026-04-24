// ═══════════════════════════════════════════════════
//  BusinessSiteBuilders — Backend Server
//  • POST /api/contact  → sends email to BSB Gmail
//  • POST /api/lead     → sends chatbot lead email
//  • GET  /api/health   → health check
// ═══════════════════════════════════════════════════

const express    = require('express');
const nodemailer = require('nodemailer');
const cors       = require('cors');
const rateLimit  = require('express-rate-limit');
require('dotenv').config();

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──────────────────────────────────────
app.use(express.json());
app.use(express.static('public'));         // serve index.html from /public
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || '*' }));

// Rate-limit: max 10 form submits per IP per 15 minutes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { ok: false, message: 'Too many requests. Please try again later.' }
});
app.use('/api', limiter);

// ── Nodemailer transport (Gmail) ────────────────────
//    Set GMAIL_USER and GMAIL_APP_PASSWORD in .env
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,          // buisnesssitebuilders@gmail.com
    pass: process.env.GMAIL_APP_PASSWORD   // 16-char App Password (not account password)
  }
});

// ── Helper: send email ──────────────────────────────
async function sendMail({ to, subject, html }) {
  return transporter.sendMail({
    from: `"BSB Website" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html
  });
}

// ── POST /api/contact ───────────────────────────────
// Triggered when visitor submits the contact form
app.post('/api/contact', async (req, res) => {
  const { name, email, phone, service, budget, message } = req.body;

  if (!name || !email) {
    return res.status(400).json({ ok: false, message: 'Name and email are required.' });
  }

  const html = `
  <div style="font-family:sans-serif;max-width:600px;margin:auto;background:#0A0A0A;color:#fff;border-radius:12px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#8B7050,#B8996A);padding:24px 32px;">
      <h2 style="margin:0;font-size:22px;color:#fff;">📥 New Project Inquiry — BSB Website</h2>
    </div>
    <div style="padding:28px 32px;background:#141414;">
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:10px 0;color:#B8996A;font-size:12px;letter-spacing:1px;text-transform:uppercase;width:130px;">Name</td>
            <td style="padding:10px 0;color:#fff;">${name}</td></tr>
        <tr style="border-top:1px solid #222;">
            <td style="padding:10px 0;color:#B8996A;font-size:12px;letter-spacing:1px;text-transform:uppercase;">Email</td>
            <td style="padding:10px 0;color:#fff;"><a href="mailto:${email}" style="color:#D4B896;">${email}</a></td></tr>
        <tr style="border-top:1px solid #222;">
            <td style="padding:10px 0;color:#B8996A;font-size:12px;letter-spacing:1px;text-transform:uppercase;">Phone</td>
            <td style="padding:10px 0;color:#fff;">${phone || '—'}</td></tr>
        <tr style="border-top:1px solid #222;">
            <td style="padding:10px 0;color:#B8996A;font-size:12px;letter-spacing:1px;text-transform:uppercase;">Service</td>
            <td style="padding:10px 0;color:#fff;">${service || '—'}</td></tr>
        <tr style="border-top:1px solid #222;">
            <td style="padding:10px 0;color:#B8996A;font-size:12px;letter-spacing:1px;text-transform:uppercase;">Budget</td>
            <td style="padding:10px 0;color:#fff;">${budget || '—'}</td></tr>
        <tr style="border-top:1px solid #222;">
            <td style="padding:10px 0;color:#B8996A;font-size:12px;letter-spacing:1px;text-transform:uppercase;vertical-align:top;">Message</td>
            <td style="padding:10px 0;color:#fff;line-height:1.6;">${message || '—'}</td></tr>
      </table>
    </div>
    <div style="padding:16px 32px;background:#0A0A0A;text-align:center;font-size:11px;color:#555;">
      Sent from <strong style="color:#B8996A;">BusinessSiteBuilders</strong> website contact form
    </div>
  </div>`;

  try {
    await sendMail({
      to: process.env.GMAIL_USER,
      subject: `🌐 New Lead: ${name} — ${service || 'General Inquiry'}`,
      html
    });

    // Auto-reply to customer
    await sendMail({
      to: email,
      subject: '✅ We received your message — BusinessSiteBuilders',
      html: `
      <div style="font-family:sans-serif;max-width:520px;margin:auto;background:#0A0A0A;color:#fff;border-radius:12px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#8B7050,#B8996A);padding:24px 32px;">
          <h2 style="margin:0;color:#fff;">Hi ${name}! 👋</h2>
        </div>
        <div style="padding:28px 32px;background:#141414;line-height:1.7;">
          <p>Thanks for reaching out to <strong style="color:#B8996A;">BusinessSiteBuilders</strong>!</p>
          <p>We've received your inquiry and our team will get back to you within <strong>24 hours</strong> with a free consultation and custom quote.</p>
          <p style="margin-top:24px;">In the meantime, you can:</p>
          <ul style="color:#ccc;">
            <li>Call/WhatsApp: <a href="tel:+919943659440" style="color:#B8996A;">+91 99436 59440</a></li>
            <li>Instagram: <a href="https://instagram.com/bsb_developers" style="color:#B8996A;">@bsb_developers</a></li>
          </ul>
          <p style="margin-top:24px;color:#888;font-size:13px;">— J. Kingsly Jones & Y. Pradeep Raj<br>Founders, BusinessSiteBuilders</p>
        </div>
      </div>`
    });

    res.json({ ok: true, message: 'Message sent! We will contact you within 24 hours.' });
  } catch (err) {
    console.error('Mail error:', err.message);
    res.status(500).json({ ok: false, message: 'Failed to send email. Please try again or contact us directly.' });
  }
});

// ── POST /api/lead ──────────────────────────────────
// Triggered by chatbot when lead info is collected
app.post('/api/lead', async (req, res) => {
  const { name, need, budget, source } = req.body;

  const html = `
  <div style="font-family:sans-serif;max-width:560px;margin:auto;background:#0A0A0A;border-radius:12px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#8B7050,#B8996A);padding:20px 28px;">
      <h2 style="margin:0;color:#fff;font-size:18px;">🤖 Chatbot Lead — BSB</h2>
    </div>
    <div style="padding:24px 28px;background:#141414;color:#fff;">
      <p><span style="color:#B8996A;">Name:</span> ${name}</p>
      <p><span style="color:#B8996A;">Need:</span> ${need}</p>
      <p><span style="color:#B8996A;">Budget:</span> ${budget}</p>
      <p><span style="color:#B8996A;">Source:</span> ${source || 'Chatbot'}</p>
    </div>
  </div>`;

  try {
    await sendMail({
      to: process.env.GMAIL_USER,
      subject: `🤖 Chatbot Lead: ${name} — ${need}`,
      html
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false });
  }
});

// ── GET /api/health ─────────────────────────────────
app.get('/api/health', (_, res) => res.json({ ok: true, service: 'BSB Backend', time: new Date() }));

// ── Start ───────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ BSB Backend running on http://localhost:${PORT}`);
  console.log(`   Gmail user: ${process.env.GMAIL_USER || '⚠ NOT SET — check .env'}`);
});
