# BOOKORA — Premium Digital eBook Store
**Tagline:** *Discover. Read. Grow.*

BOOKORA is a full-stack, mobile-first Progressive Web Application (PWA) for discovering, purchasing, and reading digital eBooks, built with React, TypeScript, Tailwind CSS, Node.js, Express, MySQL, and Razorpay.

---

## 1. Project Structure

```text
bookora/
├── database/
│   ├── schema.sql          # Complete MySQL 8.0+ relational schema (15 tables)
│   └── seed.sql            # Sample categories, 8 eBooks (free & paid), coupons, notifications
├── server/
│   ├── .env.example        # Backend environment template
│   ├── package.json
│   ├── storage/ebooks/     # PRIVATE PDF storage (never publicly exposed)
│   ├── uploads/covers/     # Public cover images
│   ├── tests/core.test.js  # Automated security & Razorpay HMAC verification tests
│   └── src/
│       ├── index.js        # Express server entry point
│       ├── config/         # Environment & MySQL pool
│       ├── middleware/     # Auth, Admin guard, Rate limiting, Sanitization, Multer uploads
│       ├── utils/          # scrypt password hashing, JWT, Razorpay HMAC-SHA256, Email
│       ├── routes/         # Auth, Books, Categories, Cart, Wishlist, Orders, Library, Admin, Support
│       └── scripts/        # generateSamplePdfs.js & seedAdmin.js
└── client/
    ├── .env.example        # Frontend environment template
    ├── public/             # manifest.json, sw.js, offline.html, PWA icons
    └── src/                # React + TypeScript + Tailwind CSS (20 customer pages + Admin Dashboard)
```

---

## 2. External Credentials You Need

Before running paid checkouts, gather:
1. **MySQL 8.0+ (or MariaDB)** username & password.
2. **Razorpay Keys** (Free Test Mode available):
   - Sign in to [https://dashboard.razorpay.com/](https://dashboard.razorpay.com/)
   - Go to **Account & Settings → API Keys → Generate Test Key**
   - Copy your **Key ID** (`rzp_test_...`) and **Key Secret**.
3. **Optional SMTP Email** (for password reset emails; if left blank, reset links print safely in the server terminal).

---

## 3. Step-by-Step Installation & Run Guide

### Step 1: Set Up the MySQL Database
Open your terminal and log into MySQL, then import the schema and seed data:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### Step 2: Configure Backend Environment
```bash
cd server
cp .env.example .env
```
Open `server/.env` and update:
- `DB_USER` and `DB_PASSWORD`
- `JWT_SECRET` (any random 32+ character string, e.g., generated via `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`

### Step 3: Install Backend Dependencies, Generate Sample PDFs & Seed Admin
```bash
npm install
npm run seed:pdfs
npm run seed:admin
```
This creates:
- **Admin account:** `admin@bookora.app` / `ChangeMe@Bookora2026` (change this in `server/.env` before running `seed:admin` in production!)
- **Demo customer:** `reader@bookora.app` / `Reader@2026`

### Step 4: Run Backend Tests & Start the API Server
```bash
npm test
npm run dev
```
The API will run at `http://localhost:5000`.

### Step 5: Install & Start the Frontend
Open a second terminal:
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173` in your browser (or mobile browser on the same Wi-Fi).

---

## 4. Installing as a PWA & Converting to an Android APK

### Install on Android / Desktop Browser (PWA)
1. Build and serve the frontend in production (`npm run build` in `client/`).
2. Open the site in Chrome on Android or Desktop.
3. Tap **Profile → Install App** (or Chrome menu → **Install app / Add to Home screen**).

### Convert to Native Android APK (Capacitor)
1. In `client/`, run `npm run build` to generate `client/dist/`.
2. Initialize Capacitor:
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap init BOOKORA com.bookora.app --web-dir=dist
   npx cap add android
   npx cap sync
   ```
3. Open `client/android` in Android Studio (or build via Gradle `./gradlew assembleRelease`) to produce your signed `.apk` / `.aab`.
