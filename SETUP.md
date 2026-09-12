# EduSphere — Firebase Setup & Launch Guide

Follow these steps in order. The whole setup takes about 15 minutes.

---

## 1. Create a Firebase project

1. Go to **https://console.firebase.google.com** and sign in.
2. Click **"Add project"** → enter a name, e.g. `edusphere-prod`.
3. Disable Google Analytics (optional) → **"Create project"**.

---

## 2. Enable Email/Password Authentication

1. In the left sidebar: **Build → Authentication → Get started**.
2. Click the **"Sign-in method"** tab.
3. Click **Email/Password** → toggle **Enable** → **Save**.

---

## 3. Create the Firestore database

1. In the left sidebar: **Build → Firestore Database → Create database**.
2. Choose **"Start in production mode"** (you will deploy real rules in step 6).
3. Pick a region close to your users (e.g. `us-east1`).
4. Click **Enable**.

---

## 4. Register a Web App & copy config values

1. In the Firebase console, click the **gear icon → Project settings**.
2. Scroll to **"Your apps"** → click the **`</>`** (Web) icon.
3. Enter an app nickname (e.g. `EduSphere Web`) → click **"Register app"**.
4. Copy the `firebaseConfig` object shown — you need these values next.

---

## 5. Fill in `.env.local`

Open `C:\Users\kulth\my-app\.env.local` and replace every placeholder:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
```

> **Never commit `.env.local` to git.** It should already be in `.gitignore`.

---

## 6. Deploy Firestore Security Rules

### Option A — Firebase CLI (recommended)

```powershell
# Install the CLI once (if not already installed)
npm install -g firebase-tools

# Log in
firebase login

# Select your project
firebase use --add   # choose your project when prompted

# Deploy rules
firebase deploy --only firestore:rules
```

### Option B — Firebase console

1. Open **Firestore Database → Rules** tab.
2. Paste the entire content of `firestore.rules` into the editor.
3. Click **"Publish"**.

---

## 7. (Optional) Seed sample courses

The seed script uses the **Firebase Admin SDK**, which bypasses Security Rules and writes data directly.

### 7a. Generate a service-account key

1. In Project settings → **"Service accounts"** tab.
2. Click **"Generate new private key"** → confirm.
3. Save the downloaded JSON as `C:\Users\kulth\my-app\service-account.json`.
4. **Never commit this file.** Add it to `.gitignore`:
   ```
   service-account.json
   ```

### 7b. Create a real instructor account first

1. Start the dev server: `npm run dev`
2. Open **http://localhost:3000/signup**
3. Sign up choosing **Instructor** role. Note that user's UID:
   - Open **Firebase console → Authentication → Users** tab.
   - Copy the **UID** column for your new instructor.

### 7c. Edit `seed.mjs`

Open `seed.mjs` and replace the two placeholder values near the top:

```js
const INSTRUCTOR_ID   = 'PASTE_UID_HERE';         // ← from step 7b
const INSTRUCTOR_NAME = 'Your Instructor Name';    // ← matching your profile
```

### 7d. Run the seeder

```powershell
# Install firebase-admin (dev dependency, not bundled in the app)
npm install --save-dev firebase-admin

# Run the seed script
node seed.mjs
```

You should see output like:

```
🌱 EduSphere seeder starting…

✅ Created course: "The Complete Web Development Bootcamp" (abc123)
   └─ 5 lessons added

✅ Created course: "Python for Data Science & Machine Learning" (def456)
   └─ 5 lessons added
…
🎉 Seeding complete!
```

---

## 8. Run the development server

```powershell
npm run dev
```

Open **http://localhost:3000** — the home page should display the seeded courses.

---

## 9. Test the full user journey

### As a Learner
1. Sign up at `/signup` with role **Learner**.
2. Browse `/courses`, click a course, click **Enroll**.
3. Go to `/my-courses` → click **Continue** → learn lessons.
4. Mark all lessons complete → certificate at `/certificate/<courseId>`.

### As an Instructor
1. Sign up (or log in) with role **Instructor**.
2. Visit `/instructor` → click **New Course**.
3. Fill in details → save → add lessons.
4. Verify a learner can see and enroll in your new course.

---

## 10. Deploy to production (Vercel)

```powershell
# Build locally to catch errors
npm run build

# Push to GitHub, then:
# 1. Go to https://vercel.com → Import Project
# 2. Connect your GitHub repo
# 3. Add all NEXT_PUBLIC_* env vars from .env.local in Vercel dashboard
# 4. Click Deploy
```

Vercel auto-deploys on every push to `main`.

---

## Quick-reference: Firestore collections

| Collection       | Key fields                                              |
|------------------|---------------------------------------------------------|
| `users`          | `uid`, `name`, `email`, `role` (learner\|instructor), `createdAt` |
| `courses`        | `title`, `description`, `instructorId`, `instructorName`, `category`, `difficulty`, `duration`, `imageUrl`, `lessonCount`, `enrollmentCount` |
| `lessons`        | `courseId`, `title`, `content`, `duration`, `lessonOrder` |
| `enrollments`    | `learnerId`, `courseId`, `progress` (0–100), `completed` (bool), `enrolledAt` |
| `lessonProgress` | `learnerId`, `courseId`, `lessonId`, `completedAt`     |
| `certificates`   | `learnerId`, `courseId`, `courseTitle`, `learnerName`, `completedAt` |
