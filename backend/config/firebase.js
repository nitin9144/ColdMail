import admin from "firebase-admin";
import fs from "node:fs";

function getFirebaseCredential() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    const serviceAccount = JSON.parse(
      fs.readFileSync(process.env.FIREBASE_SERVICE_ACCOUNT_PATH, "utf8")
    );
    return admin.credential.cert(serviceAccount);
  }

  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    });
  }

  return null;
}

const credential = getFirebaseCredential();
if (!credential) {
  console.warn("Firebase Admin credentials are not configured.");
}

export const firebaseApp =
  admin.apps.length > 0
    ? admin.app()
    : credential
      ? admin.initializeApp({ credential })
      : null;
