# TELEASSIST — React + Firebase

A service issue reporting and ticket tracking starter based on the supplied Vallador Lab 3 document.

## Included workflow
1. Customers register/sign in.
2. Customers submit a telecommunications issue (internet interruption, weak signal, or other).
3. The app creates a unique ticket number and stores the ticket in Firestore.
4. Customers see their tickets, current status, and update history.
5. Staff roles (admin, representative, technician) can view tickets and update status.
6. Admin/representative staff can assign a technician.

## Requirements
- Node.js 20+ recommended
- A Firebase project

## Setup
1. Extract the ZIP and open the folder in VS Code.
2. Run `npm install`.
3. In Firebase Console, create a project and enable **Authentication → Email/Password**.
4. Create a **Cloud Firestore** database.
5. Copy `.env.example` to `.env` and fill in the Firebase web app configuration.
6. In Firebase Console → Firestore → Rules, publish the contents of `firestore.rules`.
7. Run `npm run dev`.

## Staff account setup
For safety, public registration always creates a `customer` account. Do not let a browser user choose their own staff role.
To create staff accounts:
1. Register the staff email normally.
2. In Firebase Console → Firestore → `users` → matching UID document, change `role` to `admin`, `representative`, or `technician`.
3. Sign out and sign in again.

## SMS / Email notifications
The UI and ticket history are ready for notification integration. Actual SMS/email delivery is **not enabled** in this frontend starter. Connect a trusted backend (for example, a Firebase Cloud Function with an email provider and an SMS provider) and store provider credentials only in server-side secrets. Never put private API keys in React or `.env` variables prefixed with `VITE_`.

## Important security note
The included Firestore rules are a starting point, not a substitute for a production security review. The app does not allow customers to assign staff roles. For production, validate all ticket fields and permitted status transitions in trusted server code, add App Check, and test rules with the Firebase Emulator Suite.

## Main source files
- `src/firebase.ts` — Firebase initialization
- `src/contexts/AuthContext.tsx` — authentication and user profile
- `src/services/tickets.ts` — Firestore ticket operations
- `src/pages/*` — application screens
