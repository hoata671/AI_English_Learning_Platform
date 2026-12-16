# MongoDB Atlas Setup

## Backend Environment

Create or update `backend/.env`:

```env
MONGODB_URL=mongodb+srv://<username>:<password>@cluster.mongodb.net/star_english?retryWrites=true&w=majority
MONGODB_DB_NAME=star_english
```

Replace `<username>`, `<password>`, and `cluster.mongodb.net` with the Atlas Database User and Cluster connection string.

## Test Atlas Connection

```bash
cd backend
.venv\Scripts\activate
python scripts/check_mongodb_atlas.py
```

Expected output:

```bash
MongoDB Atlas ping succeeded: star_english
```

The app endpoint also checks the same connection:

```bash
GET http://127.0.0.1:8000/api/health/db
```

## Migrate Local Users

If you already have local data:

```bash
mongodump --uri="mongodb://localhost:27017/star_english" --collection=users --out=./mongo-backup
mongorestore --uri="mongodb+srv://<username>:<password>@cluster.mongodb.net/star_english?retryWrites=true&w=majority" ./mongo-backup/star_english
```

If you do not need local data, create the first admin directly on Atlas:

```bash
cd backend
.venv\Scripts\activate
python scripts/create_admin.py
```

