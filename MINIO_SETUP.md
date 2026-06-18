MinIO setup for local development and video storage

This project uses S3-compatible storage for video assets. For local/dev usage (no credit card required) run MinIO and configure the app to use it.

1) Run MinIO (Docker)

```bash
docker run -p 9000:9000 -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin \
  -e MINIO_ROOT_PASSWORD=minioadmin \
  -v $(pwd)/minio_data:/data \
  -d --name minio minio/minio server /data --console-address ":9001"
```

2) Create bucket

- Open the MinIO console at: http://localhost:9001 (user: `minioadmin`, pass: `minioadmin`)
- Create a bucket named `agilisium-lms` (or any name; match it in `.env.local`)

Or use the `mc` client (https://min.io/docs/minio/linux/reference/minio-mc.html):

```bash
mc alias set local http://localhost:9000 minioadmin minioadmin
mc mb local/agilisium-lms
mc policy set public local/agilisium-lms   # optional
mc ls local
```

3) Configure environment

Add the following to your `.env.local` (do NOT commit this file):

```
STORAGE_TYPE=minio
STORAGE_ENDPOINT=http://localhost:9000
STORAGE_ACCESS_KEY=minioadmin
STORAGE_SECRET_KEY=minioadmin
STORAGE_BUCKET=agilisium-lms
STORAGE_REGION=us-east-1
```

The project also accepts the legacy `MINIO_*` variables; `.env.example` already contains both.

4) Restart the development server

```bash
pnpm dev
# or
npm run dev
```

5) Verify uploads and playback

- Use the app UI: sign in as a course admin/session host and upload a video on a session. The video record will be stored in the database with `storageKey`.
- Verify the object exists in MinIO via console or `mc ls local/agilisium-lms`.
- Fetch the signed URL via the app endpoint (e.g., open the session in the UI or GET `/api/videos/{videoId}`) and confirm the `downloadUrl` opens/streams the video.

Notes & troubleshooting

- Range requests: MinIO supports Range requests used by HTML5 video; if playback stalls, verify CORS and caching settings on your deployment.
- Production: for production, run MinIO on a secure host, secure credentials in environment variables, and consider putting a CDN (Cloudflare, CloudFront) in front for global delivery.
- Deleting videos: the app will call the storage delete API when replacing videos; verify bucket lifecycle and permissions.

If you want, I can generate a tiny test script to upload a sample video into MinIO using the existing `uploadFile` logic (server-side), but that would add a file to the repo — tell me if you want that.