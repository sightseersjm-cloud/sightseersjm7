# 🌴 Sight Seers Caribbean Adventures — Vercel Deployment

A fully CMS-powered Caribbean travel website deployable to Vercel in under 10 minutes.

---

## ✅ Correct File Structure (IMPORTANT)

Your GitHub repo must look exactly like this:

```
sightseers/
├── Design_Reference.html   ← your website source (root level)
├── build.js                ← Vercel build script
├── vercel.json             ← Vercel config
├── package.json            ← dependencies
├── .gitignore
├── public/
│   └── bridge.js           ← MUST be inside public/ folder
└── api/
    ├── settings.js         ← settings API
    └── upload.js           ← image upload API
```

> ⚠️ `bridge.js` MUST be inside the `public/` folder — NOT in the root.
> `api/settings.js` and `api/upload.js` MUST be inside an `api/` folder — NOT in the root.

---

## 🚀 Step-by-Step Deploy Guide

### Step 1 — Prepare your computer

1. Install [Node.js](https://nodejs.org) if you haven't (pick the LTS version)
2. Install [Git](https://git-scm.com/downloads) if you haven't

---

### Step 2 — Set up your project folder

1. Create a folder on your desktop called `sightseers`
2. Inside it, create two subfolders: `public` and `api`
3. Place your files like this:
   - `Design_Reference.html` → root of `sightseers/`
   - `build.js` → root of `sightseers/`
   - `vercel.json` → root of `sightseers/`
   - `package.json` → root of `sightseers/`
   - `.gitignore` → root of `sightseers/`
   - `bridge.js` → inside `sightseers/public/`
   - `settings.js` → inside `sightseers/api/`
   - `upload.js` → inside `sightseers/api/`

---

### Step 3 — Push to GitHub

Open Terminal (Mac) or Command Prompt (Windows) inside your `sightseers` folder, then run:

```bash
git init
git add .
git commit -m "Initial Sightseers deploy"
```

Then:
1. Go to [github.com](https://github.com) and sign in (free account)
2. Click the **+** icon → **New repository**
3. Name it `sightseers`, leave it Public, click **Create repository**
4. Copy the commands GitHub shows you under "push an existing repository" — they look like:

```bash
git remote add origin https://github.com/YOUR_USERNAME/sightseers.git
git branch -M main
git push -u origin main
```

Paste and run those in your terminal.

---

### Step 4 — Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with your GitHub account (free)
2. Click **Add New → Project**
3. Find your `sightseers` repo and click **Import**
4. Leave ALL settings exactly as they are — Vercel reads `vercel.json` automatically
5. Click **Deploy**
6. Wait ~60 seconds — your site is live! ✅

---

### Step 5 — Add Storage (required for admin saves & image uploads)

After your first deploy, you need to connect two free storage databases:

#### Vercel Blob (saves settings AND images)

1. In your Vercel dashboard, click the **Storage** tab
2. Click **Create Database** → choose **Blob**
3. Name it `sightseers-blob` → click **Create & Continue**
4. Click **Connect to Project** → select your `sightseers` project → **Connect**
5. Done ✅

#### Re-deploy after adding storage

Go back to your project in Vercel and click **Redeploy** (or push any small change to GitHub).

---

### Step 6 — Test your site

1. Visit your live Vercel URL (e.g. `https://sightseers.vercel.app`)
2. Scroll to the bottom and find the **Admin** section
3. Enter passcode: **`SightSeers2026!`**
4. Edit something, click **Save Changes**
5. Refresh the page — your changes should still be there ✅

---

## ✏️ What you can edit in the Admin Portal

- ✅ Brand name, tagline, contact info
- ✅ Hero slider images (upload from your computer)
- ✅ Hero text, eyebrow, subtitle
- ✅ About section text and image
- ✅ Tours — add, edit, remove packages
- ✅ Blog posts
- ✅ Customer gallery images
- ✅ Stays / accommodation listings
- ✅ Map pins and popups
- ✅ Special offers section
- ✅ Account & Blog Writer section

---

## 🖼️ Image Upload Guidelines

| Slot | Recommended size |
|---|---|
| Hero slides | 1920 × 1080 px |
| Tour cards | 800 × 600 px |
| About section | 1200 × 900 px |
| Blog thumbnails | 800 × 500 px |

---

## ❓ Troubleshooting

**"bridge.js gives a 404 error"**
→ Make sure `bridge.js` is inside the `public/` folder, not the root.

**"Settings not saving after deploy"**
→ Add the Blob database and redeploy (see Step 5 above).

**"Images not uploading"**
→ Add the Blob database and redeploy (see Step 5 above).

**"Admin portal won't open / escapeHtml error in console"**
→ Make sure you are using the fixed `Design_Reference.html` provided — the original had a missing function.

**"Site looks broken"**
→ Check that `Design_Reference.html` is in the project root (not inside any subfolder).

---

## 📧 Support

📧 sightseersjm@gmail.com
📱 Instagram / TikTok: @sightseers.jm
