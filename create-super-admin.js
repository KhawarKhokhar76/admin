const admin = require("firebase-admin");

// 🔐 Load your service account JSON
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const auth = admin.auth();
const db = admin.firestore();

async function createSuperAdmin() {
  try {
    // 1. Create Firebase Auth user
    const user = await auth.createUser({
      email: "khawar@aura.com",
      password: "khawar123",
      displayName: "Khawar Admin",
    });

    console.log("✅ Auth user created:", user.uid);

    // 2. Add to Firestore (adminUsers collection)
    await db.collection("adminUsers").doc(user.uid).set({
      email: "khawar@aura.com",
      name: "Khawar Admin",
      role: "superadmin",
      createdAt: new Date(),
    });

    console.log("✅ Firestore admin record created");

    console.log("🎉 Super Admin Ready!");
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

createSuperAdmin();