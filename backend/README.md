# Donor Backend

Run:

```bash
npm install
copy .env.example .env
npm run dev
```

Main donor API prefix: `/api/donor`.

Cloudinary upload flow:
1. `POST /api/donor/upload` with `images`.
2. Save returned `uuid` values.
3. Send those UUIDs as `imageUuids` while creating donation.
