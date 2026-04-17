const admin = require('firebase-admin');
const fs = require('fs');

// Path to your service account key file
const serviceAccount = JSON.parse(fs.readFileSync('firebase-service-account.json', 'utf8'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function seed() {
  const username = 'umjc25';
  const password_hash = '$2b$12$u4in2kKArl3I7z8D0oSpFOfWugpm.JYwau1cllYmE7ctNEXMq5hpi'; // kl33550!

  console.log('Checking for existing admin user...');
  const snapshot = await db.collection('users').where('username', '==', username).get();

  if (snapshot.empty) {
    await db.collection('users').add({
      username: username,
      password_hash: password_hash
    });
    console.log('Successfully created admin user: umjc25');
  } else {
    console.log('Admin user umjc25 already exists.');
  }
}

seed().then(() => process.exit()).catch(err => { console.error(err); process.exit(1); });
