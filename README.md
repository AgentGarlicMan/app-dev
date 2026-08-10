# app-dev
## FOUR SHO - REPOSITORY

### Software Design - 06 Task Performance # 1 

### OPTIMUS PRIME
![Optimus Prime](Optimus.jfif)


Age: 9 Million Years Old

Race: Cybertronian  

>Optimus Prime is a Cybertronian, a member of an extraterrestrial species of sentient self-configuring modular robotic lifeforms (e.g. cars and other objects), a blend of biological evolution and technological engineering. He is the primary hero of the story, opposing the Decepticon leader Megatron.

## MY GLORIOUS KING LEBRON JAMES

![](Lebron.jfif)

> Boy oh boy where do I even begin. Lebron… honey, my pookie bear. I have loved you ever since I first laid eyes on you. The way you drive into the paint and strike fear into your enemies eyes. Your silky smooth touch around the rim, and that gorgeous jumpshot. I would do anything for you. I wish it were possible to freeze time so I would never have to watch you retire. You had a rough childhood, but you never gave up hope. You are even amazing off the court, you're a great husband and father, sometimes I even call you dad. I forvever dread and weep, thinking of the day you will one day retire. I would sacrifice my own life it were the only thing that could put a smile on your beautiful face. You have given me so much joy, and heartbreak over the years. I remember when you first left clevenland and its like my heart got broken into a million pieces. But a tear still fell from my right eye when I watched you win your first ring in miami, because deep down, my glorious king deserved it. I just wanted you to return home. Then allas, you did, my sweet baby boy came home and I rejoiced. 2015 was a hard year for us baby, but in 2016 you made history happen. You came back from 3-1 and I couldn't believe it. I was crying, bawling even, and I heard my glorious king exclaim these words,
"CLEVELAND, THIS IS FOR YOU!" Not only have you changed the game of basketball and the world forever, but you've eternally changed my world. And now you're getting older, but still the goat, my goat. I love you pookie bear, my glorious king, Lebron James. 🥰❤️🫶🏽

## Database Backups

The `scripts/backup-db.js` script exports the full Firebase Realtime Database to a timestamped JSON file using the [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup).

### What the script does

- Connects to the Firebase Realtime Database using the provided service account credentials
- Fetches all data from the root reference (`/`)
- Writes the snapshot to `backups/backup-YYYY-MM-DD.json` using today's date
- Never overwrites an existing backup file, preserving the full backup history
- If credentials are not provided, writes a placeholder file and exits cleanly

### Running manually

```bash
FIREBASE_SERVICE_ACCOUNT='{"type":"service_account",...}' \
  FIREBASE_DB_URL='https://your-project.firebaseio.com' \
  bun run scripts/backup-db.js
```

You can also point `FIREBASE_SERVICE_ACCOUNT` to a local JSON key file path instead of an inline JSON string:

```bash
FIREBASE_SERVICE_ACCOUNT='/path/to/service-account.json' \
  FIREBASE_DB_URL='https://your-project.firebaseio.com' \
  bun run scripts/backup-db.js
```

### Required environment variables

| Variable | Description |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | Service account credentials as a JSON string, or a path to a `.json` key file |
| `FIREBASE_DB_URL` | Your Firebase Realtime Database URL (e.g. `https://your-project-default-rtdb.firebaseio.com`) |

### Backup storage

Backups are stored in the `backups/` directory as JSON files named `backup-YYYY-MM-DD.json`. Each file contains the full database snapshot for that date. Existing files are never deleted or overwritten.

### Restoring from a backup

To restore data from a backup file:

1. **Via Firebase Admin SDK** - Load the JSON and use `admin.database().ref('/').set(data)` to write it back
2. **Via Firebase Console** - Go to your project's Realtime Database, click the three-dot menu, and use "Import JSON" to upload the backup file

### GitHub Actions automation

The workflow at `.github/workflows/firebase-backup.yml` automates daily backups:

- **Schedule:** Runs every day at 2:00 AM UTC
- **Manual trigger:** Can also be triggered manually via the "Actions" tab using `workflow_dispatch`
- **Required secrets:** Configure these in your repo settings under Settings > Secrets and variables > Actions:
  - `FIREBASE_SERVICE_ACCOUNT` - your service account credentials JSON
  - `FIREBASE_DB_URL` - your Firebase Realtime Database URL
- **Output:** The backup file is committed and pushed back to the repository automatically
