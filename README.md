# BusinessSiteBuilders — Backend

A lightweight Node.js/Express backend for the BSB website with:

- ✅ **GPay/UPI payment** — clicking any pricing button opens a UPI deep-link (mobile) or shows a QR code modal (desktop) pointing to `kingslyjones66@oksbi`
- ✅ **Contact form emails** — submissions are sent directly to `buisnesssitebuilders@gmail.com` via Nodemailer (no email client pop-up needed)
- ✅ **Auto-reply** — customer receives a confirmation email instantly
- ✅ **Chatbot lead emails** — chatbot leads are emailed to BSB automatically
- ✅ **Rate limiting** — prevents spam (10 submits per IP per 15 min)
- ✅ **Fallback** — if backend is down, falls back to `mailto:` link

---

## 📁 Project Structure

```
bsb-backend/
├── server.js          ← Express API server
├── package.json
├── .env.example       ← Rename to .env and fill in credentials
└── public/
    └── index.html     ← Your website (served by Express)
```

---

## 🚀 Setup (Step by Step)

### 1. Install Node.js
Download from https://nodejs.org (version 18 or higher)

### 2. Install dependencies
```bash
cd bsb-backend
npm install
```

### 3. Configure Gmail (one-time setup)

> ⚠️ You CANNOT use your regular Gmail password. You need an **App Password**.

**Steps to get a Gmail App Password:**
1. Go to your Google Account → **Security**
2. Enable **2-Step Verification** (if not already)
3. Go to **App Passwords** (search in security settings)
4. Select **Mail** → **Other** → type "BSB Website"
5. Copy the 16-character code shown

### 4. Set up environment variables
```bash
cp .env.example .env
```
Edit `.env`:
```
GMAIL_USER=buisnesssitebuilders@gmail.com
GMAIL_APP_PASSWORD=abcd efgh ijkl mnop   ← paste your App Password here
PORT=3000
```

### 5. Run the server
```bash
npm start
```
Visit http://localhost:3000 — your website is live!

---

## 🌐 Deploy to Production (Free Options)

### Option A: Railway.app (Recommended — Free)
1. Go to https://railway.app
2. New Project → Deploy from GitHub (upload this folder)
3. Add environment variables in Railway dashboard
4. Your site gets a free `.railway.app` URL

### Option B: Render.com (Free)
1. Go to https://render.com
2. New Web Service → connect GitHub
3. Build command: `npm install`
4. Start command: `npm start`
5. Add env vars in Render dashboard

### Option C: VPS / cPanel Hosting
1. Upload files via FTP
2. Run `npm install && npm start`
3. Use PM2 to keep it alive: `pm2 start server.js`

---

## 💳 How GPay Payment Works

| Device | What happens when "Pay" button is clicked |
|--------|------------------------------------------|
| Mobile (Android/iOS) | Opens Google Pay / PhonePe / any UPI app directly |
| Desktop | Shows a QR code popup the customer can scan |

**UPI ID:** `kingslyjones66@oksbi`

After payment, customers are instructed to WhatsApp the screenshot to confirm their order.

---

## 📧 Emails Sent Automatically

| Event | Who receives email |
|-------|--------------------|
| Contact form submit | BSB Gmail (formatted lead) + Customer (auto-reply) |
| Chatbot lead collected | BSB Gmail (brief lead summary) |

---

## 🔒 Security Notes

- Never commit `.env` to GitHub (it's in `.gitignore`)
- Rate limiting prevents spam form submissions
- CORS is configurable via `ALLOWED_ORIGIN` in `.env`
