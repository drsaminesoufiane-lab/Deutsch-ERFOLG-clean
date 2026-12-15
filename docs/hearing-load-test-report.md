# Hören load-test status

Date: 6 December 2026

No 10/50/100/500/1,000 concurrent-user load test has been run for the current pre-generated Cloudinary architecture. Earlier local Vercel/Upstash cache prototypes are obsolete and are no longer in the student delivery path.

The required production-library, playback authorization, streaming and quota-counter migrations are drafts and have not been applied to the database. Therefore the student streaming route has not been exercised end-to-end against a migrated staging project in this worktree.

## Verified locally

- Pure audio tests cover pitch-preserving time stretching, final speech-rate targeting, MP3 profile inspection and two-/three-speaker script validation.
- A real, short two-speaker Gemini TTS request completed in 5.7 seconds; its final MP3 measured 132.01 words/minute, mono, 24 kHz and 64 kbps.
- A real, short three-speaker Gemini TTS request completed in 13.8 seconds; its final MP3 measured 131.84 words/minute in the same format.
- The TTS request count is bounded in the draft database function at 3 RPM and 10 RPD, and the Studio batch sends serial requests with a 21-second wait. This has not been concurrency-tested against Supabase until the draft migration can be applied in staging.
- Vercel responses are streamed and accept byte ranges; the current pre-exam flow preloads the full audio before timing and caches it in the student's own browser session. First-load Vercel bandwidth is not eliminated.

## Not claimed

These observations do not prove the number of Vercel instances supported, live Cloudinary bandwidth headroom under load, or 10–1,000 simultaneous students. The authorized next capacity test should use a staging Supabase project and mocked Cloudinary/Gemini adapters before a small, quota-limited end-to-end exercise. No production deployment or migration was performed.
