import admin from 'firebase-admin';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

// Compute today's date string YYYY-MM-DD using UTC.
// The workflow cron is set to 02:00 UTC so the UTC date matches the wall-clock
// date in most timezones. If the cron is ever shifted to late UTC hours (e.g.
// 22:00+), the UTC date will be a day ahead of local time in timezones west of
// UTC. Keep the cron time and this UTC date computation in sync.
const today = new Date();
const dateStr = today.toISOString().slice(0, 10);
const backupDir = 'backups';
const backupFile = join(backupDir, `backup-${dateStr}.json`);

// Ensure backups directory exists
mkdirSync(backupDir, { recursive: true });

// Never overwrite an existing real backup file.
// Placeholder files (written when credentials are absent) are not treated as
// real backups: if the file exists but contains a placeholder marker, the real
// backup run is allowed to replace it.
if (existsSync(backupFile)) {
  let isPlaceholder = false;
  try {
    const existing = JSON.parse(readFileSync(backupFile, 'utf8'));
    isPlaceholder = existing.data === null && typeof existing.note === 'string';
  } catch {
    // Unreadable / non-JSON file — treat as a real backup and skip.
  }
  if (!isPlaceholder) {
    console.log(`Backup file ${backupFile} already exists. Skipping to preserve backup history.`);
    process.exit(0);
  }
  console.log(`Replacing placeholder backup at ${backupFile} with real snapshot.`);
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
