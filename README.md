# Form — personal fitness journal

A responsive, static React + TypeScript app designed for GitHub Pages. Includes workout creation/editing/deletion, a searchable exercise library, body-weight and contextual blood-sugar logs, progress views, and JSON backup/restore.

The original session is included accurately: **December 7, 2026, 8:00–9:05 AM**, with 10 minutes cycling, 10 minutes air cycling, 3 minutes rowing, and 5 minutes elliptical. Each exercise keeps its entered duration; the full session is **65 minutes, including breaks**. No health readings are invented.

## Run locally

Requires Node.js 22.18+ and npm.

```sh
npm ci
npm run dev
npm test
npm run build
```

`npm run test:e2e` runs isolated Playwright browser tests, without touching your personal journal. On Windows they use installed Microsoft Edge. On other platforms, run `npx playwright install chromium` first. The tests start and stop their own server on port 5180.

On Windows, use `npm.cmd` if PowerShell blocks the npm script. The production output is `dist`.

The VS Code Live Server extension cannot run the project's root `index.html` directly: it serves files as-is and does not compile React or TypeScript. Use `npm run dev` and open the URL Vite prints instead. To use Live Server, first run `npm run build`, then open `dist/index.html` with Live Server; rebuild after changes.

## Publish to GitHub Pages

1. Push this project to the repository's default branch (currently `Hardik_Shah`).
2. In the repository's **Settings → Pages**, under **Build and deployment**, choose **GitHub Actions** as the source, not **Deploy from a branch**.
3. The included deployment workflow tests, builds, and publishes the app on pushes to the default branch. After changing the Pages source, run **Deploy to GitHub Pages** from the **Actions** tab if a deployment has not started.

GitHub Pages must publish the workflow's built `dist` artifact, not the repository root: browsers cannot run the source TypeScript directly. Relative asset URLs support both project and root Pages sites. Navigation is in-page and does not require server rewrites.

## Privacy and backups

- Journal records, optional coaching profiles, and workout feedback are cached in this browser profile's local storage (`form-journal-v1`). They are not written to GitHub.
- An in-progress daily workout is saved separately in this browser, including across reloads or browser restarts. It is not in journal exports or sent to Google Sheets until you save the daily workout. Clearing browser data also removes the draft.
- **Google Sheets sync (optional)**: To manage and view your logs across any browser or device, deploy `google-apps-script/Code.gs` as a Web App in your Google Sheet (**Extensions → Apps Script → Deploy → New deployment → Web app**, Execute as **Me**, Who has access **Anyone**). Paste the Web App URL (and optional `SYNC_KEY`) into **Settings & backups → Google Sheets sync**.
  - To pre-configure the Web App URL for all browsers/devices without committing it to git, add `VITE_SHEETS_WEBAPP_URL` to `.env.local` locally and as a GitHub Actions secret/variable (`VITE_SHEETS_WEBAPP_URL`) for GitHub Pages builds. Never commit `SYNC_KEY` to a public repository.
  - **Push local → Sheet** uploads your current browser logs to the `Workouts`, `WorkoutEntries`, `Health`, and `CoachProfile` tabs.
  - **Save & pull from Sheet** loads the latest data from the Sheet (including edits made directly in Google Sheets).
  - With auto-sync enabled, saving, editing, or deleting in the app automatically pushes to your Sheet.
  - If a push fails, local changes remain pending and are retried on the next load; pulling is blocked until they are pushed. Deploy the updated Apps Script as a new web-app version to preserve live exercise start/end times in the Sheet. Older ten-column entry sheets can still be read.
- **Settings & backups → Export journal** downloads a JSON backup. **Import backup** validates the entire file and asks before replacing current data. Import does not merge records.
- Keep backups private: they contain sensitive health information. Clearing browser data removes the journal; switching browser profiles, origins, or devices requires a backup transfer.
- Anyone with access to the browser profile can read these unencrypted records. This is a personal journal, not a multi-user clinical system.
- Exercise reference photos are bundled locally. The Unsplash cover photo and Google Fonts are requested externally, without journal values.
- Failed reads disable writes until an explicit restore or reset, protecting unreadable saved data. Failed saves display an error and do not update application state.

## Exercise and health guidance

Open **Exercise library** to browse the available movements by muscle group, exercise category, or search; these filters can be combined. Movements that work multiple muscle groups appear under each relevant group but remain a single exercise in workout logs. Each exercise card opens movement-reference images with a description and form tip, and can be added to a workout.

Choose **Log workout**, or select an exercise in the library, to start a daily workout. Strength exercises ask for sets, reps, and optional weight before starting; no duration input is needed. Press **End exercise** when you finish any movement (the app cannot detect when you stop). Start and end are recorded automatically; timed cardio and mobility are recorded in completed whole minutes, so finish them after at least one minute. Only one exercise can be in progress at once. Started exercises are hidden from the library for that local day, but may be added again from the workout selector.

Close and reopen the workout to continue its saved draft. When finished, end all exercises and choose **Save daily workout** to save them together and, if configured with auto-sync, upload once. Additional live exercises saved later that day are appended to that day's latest saved session. Use **Enter a past workout instead** for manual historical entries. Sessions cannot cross midnight; remove any unfinished exercise that crosses midnight and save the remaining completed entries separately.

The homepage shows **Today's exercise suggestions** until a workout is logged for the current local day, then switches to **Tomorrow's exercise suggestions**, labeled with the next calendar date. Suggestions consider the preceding seven days of actual strength training, as well as recovery; personalized plans also respect the selected schedule and coaching stage. This is independent of the selected log-calendar week and does not skip tomorrow if it is a rest day. Choose **Build my personal program** or **Your coach** to save an optional private profile: goal, preferred days, session budget, previous experience, coaching style, safety reminders, and restrictions. Once configured, the coach replaces the introductory hero at the top of the homepage, with a specific next-strength preview even on recovery days. Without a profile, optional introductory movement ideas remain available.

The coach provides named exercises with reference photos, working sets, rep ranges, rest, form cues, and conservative effort guidance. Foundation and Beginner use alternating full-body A/B sessions with up to three nonconsecutive strength days; additional preferred gym days are easy cardio/mobility, not extra lifting. Later stages use an upper/lower split with at most four strength days. Shorter time budgets reduce volume; longer budgets are not quotas to fill. Recorded loads are explicitly historical references, not prescribed starting weights or automatic increases.

Actual prior-day strength, including timed strength movements, overrides an early-stage scheduled lifting day. Recent soreness or very high effort prompts an easier plan; pain, feeling unwell, or a marked unresolved restriction pauses exercise suggestions for professional review. Pain/unwell feedback does not silently expire: update the recovery check after addressing the concern. After logging today, the homepage confirms no extra session is needed and previews tomorrow's plan; the full program also shows the next strength routine. Plans are never automatically saved as completed workouts.

The roadmap is **Foundation → Beginner → Intermediate → Advanced → Advanced+ (coach-led specialization)**. Everyone starts provisionally at Foundation because a log cannot assess technique. These are app stages, not validated fitness classifications or a promise of reaching an elite level. Advancement requires distinct strength days in the current stage with explicitly recorded confident technique, recovered status, effort at or below 7/10, minimum time in stage, no recent pain/unwell feedback, and an explicit qualified-trainer/clinician-restriction review confirmation. Unrated workouts do not establish readiness. No automatic promotion occurs; advanced specialization requires an in-person qualified trainer.

Optional workout feedback records session effort, technique confidence, and a recovery check. Profiles, stage, and feedback survive editing and JSON backup/restore. Existing version-1 records and backups without coaching fields remain valid.

Suggestions are transparent rule-based fitness guidance, not a medical assessment or a replacement for a qualified trainer or clinician. Diabetes reminders recommend reviewing the routine and exercise/glucose-monitoring plan with a clinician before increasing intensity. The coach never interprets glucose/weight readings or adjusts food, medication, or workouts from those readings. Free-text restriction notes are not automatically interpreted: mark an unresolved restriction as needing professional review to pause suggestions. Units are kg and mg/dL; health logs retain meal/measurement context and notes.

Sessions must start and finish on the same day. Exercise time cannot exceed session time. Strength entries support sets, reps, and resistance; duration is optional when sets and reps are supplied.

The interface focuses on workout entries, session start/end times, and logged days. There are no active-time totals or estimated durations for strength exercises. The weekly view marks days with workout logs, regardless of whether those entries use minutes, sets/reps, or steps. Session duration is calculated only from start/end times and explicitly includes breaks; individual entered exercise minutes remain visible in session details.

Walking and other entries can also record a step count, with or without a duration. Steps do not imply an estimated time or distance. Step counts survive workout editing and JSON backup/restore; older backups without steps remain supported. Use separate entries when the weight or repetitions change between sets, and session notes for unloaded machines or unidentified movements.

## Image credits

Some bundled reference images come from [Free Exercise DB](https://github.com/yuhonas/free-exercise-db). Its maintainers state that the exercise data is public domain, but the image rights are unverified; review ownership before publishing or distributing the images. Exercise illustrations were provided by the user; confirm their license terms before redistribution. The Cycle Cross Trainer entry uses the provided cycle cross trainer illustration; Outdoor Walking uses the provided walking illustration. Equipment designs differ by gym. The cover uses a freely available [Unsplash photograph](https://images.unsplash.com/photo-1517836357463-d25dfeac3438).

Run `npm run format` to format source files.
