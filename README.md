# MyScore Website

AI credit repair delivered through WhatsApp.

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

Then open http://localhost:5173

## Deploy to Vercel + Connect myscore.co.in

This is the fastest path to live. ~10 minutes.

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial MyScore site"
```

Create an empty repo at https://github.com/new (call it `myscore`).
Then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/myscore.git
git branch -M main
git push -u origin main
```

### Step 2 — Deploy on Vercel

1. Go to https://vercel.com and sign up with GitHub (free)
2. Click "Add New Project" → Import the `myscore` repo
3. Vercel auto-detects Vite. Click "Deploy"
4. ~60 seconds later you get a URL like `myscore-xxxx.vercel.app`

Open it. If the site loads, deployment worked.

### Step 3 — Connect your GoDaddy domain

**In Vercel:**
- Open your project → Settings → Domains
- Add `myscore.co.in` → Vercel shows DNS records you need
- Add `www.myscore.co.in` as well

You'll get records like:
- **A record:** `@` → `76.76.21.21`
- **CNAME:** `www` → `cname.vercel-dns.com`

**In GoDaddy:**
1. Log in → My Products → DNS for `myscore.co.in`
2. Delete the existing "Parked" A record GoDaddy added by default
3. Add A record: Type `A`, Name `@`, Value `76.76.21.21`, TTL `600 seconds`
4. Add CNAME: Type `CNAME`, Name `www`, Value `cname.vercel-dns.com`, TTL `1 hour`
5. Save changes

### Step 4 — Wait

DNS takes 5–30 minutes to propagate. Vercel auto-provisions a free SSL certificate once the records resolve.

When it's done, `https://myscore.co.in` serves your site.

## Updating the Site

Edit `src/App.jsx`, then:

```bash
git add .
git commit -m "your change"
git push
```

Vercel auto-redeploys in ~60 seconds.

## WhatsApp Number

The site links to `wa.me/917017491972`. To change this:
1. Open `src/App.jsx`
2. Find the constant `WHATSAPP_URL` near the top
3. Update the number and pre-filled message
4. Commit and push

## Project Structure

```
myscore-site/
├── index.html          ← Page shell, SEO meta tags
├── package.json        ← Dependencies
├── vite.config.js      ← Build config
├── public/
│   └── favicon.svg     ← Browser tab icon
└── src/
    ├── main.jsx        ← React entry point
    └── App.jsx         ← The actual site (edit here)
```

## Notes

- Free Vercel tier handles up to ~100K requests/month — far beyond what a pilot site needs
- SSL certificate is automatic and free
- Every git push to `main` triggers an automatic redeployment
- The whole thing costs £0/month unless you exceed Vercel free limits
