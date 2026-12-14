MAMACARE

Local development
1. Install Node.js LTS.
2. Open this folder in VS Code.
3. Run: npm install
4. Copy .env.example to .env and enter your Firebase web app configuration.
5. Run: npm run dev

Firebase project setup
1. In the Firebase Console, create a project and register a Web App.
2. In Authentication > Sign-in method, enable Email/Password.
3. Create a Cloud Firestore database in production mode.
4. Publish firestore.rules in Firestore Database > Rules.
5. Copy the Firebase web app config values into .env. The names must start with VITE_FIREBASE_.
6. Restart the Vite server after editing .env.

The Firebase web API key is part of the browser app configuration, not an admin secret.
Never put a service-account JSON file or private key in this project or in a VITE_ variable.
This project uses Firebase Authentication, Cloud Firestore, and Firebase Hosting, which
have no-cost Spark plan quotas. Firestore rules protect user profiles, private pregnancy
profiles, appointment requests, messages, care plans, private notes, and promotions.
Health documents are text notes stored privately in Firestore; file uploads are disabled
to avoid requiring Cloud Storage and billing.

Spark quotas are limited (currently 50,000 Firestore reads/day, 20,000 writes/day, 1 GiB
stored data, and 10 GiB/month network egress). Requests may be denied when a quota is
exhausted; this setup does not automatically upgrade the project or add a billing account.
Check Firebase pricing for the current limits before launch.

Administrator setup
The first active administrator must be provisioned by the project owner. Create the
account in Firebase Authentication, then create a Firestore document at users/{AUTH_USER_UID}
with these fields:
  uid: string, the Authentication UID
  name: string
  email: string, the same email as the Authentication account
  role: string, "admin"
  status: string, "active"
  createdAt: timestamp
  updatedAt: timestamp
The Firestore Console uses project-owner privileges to create this initial document.
After that, sign in through the app with that account. Admins can approve doctor profiles
and additional administrator requests. The public Administrator portal link opens
/admin-portal for administrator sign-in. Admin registration requests made on the regular
registration form remain pending until an active administrator approves them. After
sign-in, the dashboard supports provider verification, account lists, appointment
oversight, support messages, promotions, and platform reports. Administrators cannot read
mothers' private health notes.

Account workflow
- Mothers can register and use the app after their profile is created.
- Doctors can register, but their dashboard remains locked until an admin changes
  their users/{UID}.status field from "pending-verification" to "approved".
- Additional admins can request an account, but their dashboard stays locked until an
  active admin changes their users/{UID}.status field from "pending-verification" to "active".
- Users must sign in with Firebase Authentication; the app does not create local
  demo accounts or keep an editable localStorage identity.

Firestore rules deployment
To deploy the app and Firestore rules with Firebase Hosting, install the CLI, sign in, and run:
  npm install --global firebase-tools
  firebase login
  npm run build
  firebase deploy --only hosting,firestore:rules --project YOUR_FIREBASE_PROJECT_ID

The project cannot connect to your Firebase project until you create it and supply its
web app configuration in .env. Keep .env private and do not commit it.

No-cost plan note
Do not create/enable Cloud Storage for this project: Cloud Storage for Firebase requires
the Blaze billing plan. File upload is intentionally not included in the Spark-only app.
Firebase Auth and Firestore continue to work under their free quotas without attaching a
payment method. Hosting and Firestore usage are still subject to their published limits.

Clinical safety
MamaCare is not an emergency service or a substitute for professional medical care.
Avoid putting highly sensitive clinical details into private notes unless your privacy,
security, consent, and data-retention requirements have been reviewed.
