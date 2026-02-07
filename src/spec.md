# Specification

## Summary
**Goal:** Build a browser-based voice recording app that supports local recording/playback plus authenticated saving and management of recordings backed by a Motoko canister.

**Planned changes:**
- Create a recorder UI using the browser MediaRecorder API with Start, Pause/Resume, Stop, a live timer, and clear permission/unsupported-browser error states.
- Add recordings management UI: list recordings with name, created time, (optional) duration, playback, rename, delete, and download/export.
- Apply a cohesive, non-blue/purple visual theme across the app with consistent components and action styling.
- Implement a single Motoko backend actor to store per-user recording metadata and audio bytes, with methods to upload, list, fetch/download, rename, and delete (caller-isolated).
- Connect frontend to backend using React Query for fetching/caching and mutation invalidation; support saving after recording and backend-backed playback.
- Add Internet Identity sign-in/sign-out flow; allow local-only recording/playback when signed out and backend sync when signed in.
- Add and render generated static images (logo + hero/header illustration) from `frontend/public/assets/generated`.

**User-visible outcome:** Users can record audio in the browser, play it back, manage recordings (rename/delete/download), and—after signing in with Internet Identity—save and access their recordings from the backend across refreshes.
