import admin from 'firebase-admin';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

// Compute today's date string YYYY-MM-DD
const today = new Date();
const dateStr = today.toISOString().slice(0, 10);
const backupDir = 'backups';
const backupFile = join(backupDir, `backup-${dateStr}.json`);

// Ensure backups directory exists
mkdirSync(backupDir, { recursive: true });

// Never overwrite an existing backup file
if (existsSync(backupFile)) {
  console.log(`Backup file ${backupFile} already exists. Skipping to preserve backup history.`);
  process.exit(0);
}

const serviceAccountEnv = process.env.FIREBASE_SERVICE_ACCOUNT;
const dbUrl = process.env.FIREBASE_DB_URL;

// If either env var is missing, write a placeholder and exit cleanly
if (!serviceAccountEnv || !dbUrl) {
  console.log('FIREBASE_SERVICE_ACCOUNT or FIREBASE_DB_URL env vars not set.');
  console.log('Writing placeholder backup file...');

  const placeholder = {
    note: 'Placeholder backup - FIREBASE_SERVICE_ACCOUNT and FIREBASE_DB_URL env vars were not set at backup time.',
    date: dateStr,
    data: null,
  };

  writeFileSync(backupFile, JSON.stringify(placeholder, null, 2), 'utf8');
  console.log(`Placeholder backup written to ${backupFile}`);
  process.exit(0);
}

// Both env vars are present - run the real backup
try {
  console.log('Initializing Firebase Admin SDK...');

  // Parse service account: try JSON string first, then treat as file path
  let serviceAccount;
  try {
    serviceAccount = JSON.parse(serviceAccountEnv);
    console.log('Parsed FIREBASE_SERVICE_ACCOUNT as JSON string.');
  } catch {
    console.log('FIREBASE_SERVICE_ACCOUNT is not a JSON string; treating as file path...');
    const fileContents = readFileSync(serviceAccountEnv, 'utf8');
    serviceAccount = JSON.parse(fileContents);
    console.log(`Loaded service account from file: ${serviceAccountEnv}`);
  }

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: dbUrl,
  });

  console.log('Firebase Admin SDK initialized. Fetching database contents...');

  const db = admin.database();
  const snapshot = await db.ref('/').once('value');
  const data = snapshot.val();

  console.log('Database snapshot retrieved. Writing backup file...');

  const backup = {
    date: dateStr,
    databaseURL: dbUrl,
    data,
  };

  writeFileSync(backupFile, JSON.stringify(backup, null, 2), 'utf8');
  console.log(`Backup successfully written to ${backupFile}`);

  await admin.app().delete();
  process.exit(0);
} catch (err) {
  console.error('Unexpected error during backup:', err);
  process.exit(1);
}
