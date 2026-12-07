# Hören delivery and quota design

Updated 6 December 2026 for the approved-in-principle Gemini TTS + Cloudinary design.

- Gemini TTS runs only from DE Voice Studio. Student playback never calls Gemini.
- Final MP3s are authenticated Cloudinary assets. Supabase stores references, checksums, formats, review state and counters only.
- The existing database production reservation enforces the project limits (3 requests/minute and 10/day). The Studio batch submits one exercise at a time, waits 21 seconds between requests, and the database remains the authoritative limiter.
- Student access is authorized through Supabase before the signed Cloudinary origin is opened. The API streams the response and supports a single byte range instead of buffering the whole MP3 in Vercel memory. Browser session caching is scoped by logged-in user, provider, revision and part.
- No Vercel Runtime Cache or Upstash client/account is used. No audio bytes are stored in Supabase.
- Cloudinary's free plan does not provide the premium CDN token/cookie access controls. The app therefore keeps authorization in its server route. A time-limited private-download URL bypasses the CDN and Cloudinary documents that it costs twice the bandwidth, so it is not used for student playback.

## Concurrency and bandwidth limits

Different student audio requests can stream concurrently through independent server requests. This local code path has not been subjected to a realistic Vercel multi-instance load test. The service relies on Cloudinary for stored objects and Supabase for the global monthly egress guard. A successful synthetic unit test or local browser session is not evidence of 10–1,000 user production capacity.

Byte-range streaming is available for resumable clients. The current pre-exam client deliberately preloads full files before starting the timer, then uses its user-scoped browser cache; that preserves exam continuity but still transfers the file bytes through Vercel on the first load. Direct CDN delivery would expose a reusable signed URL and is not enabled.
