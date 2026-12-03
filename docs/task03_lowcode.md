# Task #03 — Same Feature in a Low-Code Platform (AppSheet)

Date: 2026-11-30 · **Honesty note up front:** I cannot create an AppSheet account, deploy an app, or take screenshots from this environment. Everything below is (a) setup instructions you can follow, and (b) an **evidence checklist of screenshots you must capture yourself**. I have not claimed any platform behaviour as verified — platform steps marked [unverified] should be confirmed while you follow them.

## Why AppSheet

AppSheet (Google's low-code platform) is free for prototyping on a personal Google account and needs no programming. The same task-creation feature maps naturally: a table for tasks, a form view for input, and column constraints for validation.

## Configuration / setup instructions

1. **Prerequisites:** a personal Google account (free). No payment method required for the Starter plan prototype tier. [unverified — plan terms may change; check appsheet.com pricing before relying on it]
2. **Create the data source:** in Google Drive, create a Google Sheets file named `TaskTracker` with one sheet named `Tasks` and a header row: `Title | Priority`. Add 2–3 fictional rows (e.g. `Buy milk | Low`) so AppSheet has structure to detect.
3. **Create the app:** go to appsheet.com → *Create app* → *Start with existing data*, choose Google Sheets → `TaskTracker`. AppSheet generates a form app over the `Tasks` table. [unverified — wizard wording varies by release]
4. **Rename the app:** in the app editor, set the app name to "Task Tracker".
5. **Restrict the view to task creation:** in the **Views** panel, keep only a *Form* view named "New Task" over the `Tasks` table (optionally a *Table* view named "All Tasks" to show the list). Set the Form view's position to the primary/reference if you want both visible.
6. **Configure the Title column:** open *Data → Tasks → Title*:
   - *Type:* `Text`.
   - *Require:* checked (makes it mandatory).
   - *Valid if:* `AND(LEN([Title]) >= 1, LEN(TRIM([Title])) <= 100)` — enforces 1–100 chars after trimming. Trim-then-store: set the column's *Editable if* as default and add a **Form saved** action or use `TRIM()` in a virtual column if exact trimmed storage is required. [unverified — AppSheet applies *Valid if* on save, but automatic trimming on store may need a virtual column workaround; see Limitations]
   - *Invalid value error:* `Title must be 1-100 characters (after trimming).`
7. **Configure the Priority column:**
   - *Type:* `Enum` with exactly three values: `Low`, `Medium`, `High`. Set *Require* checked; *Base type* Text.
   - *Invalid value error:* `Priority must be Low, Medium, or High.`
   - Using an Enum makes invalid priorities impossible from the UI; keep the *Valid if* `IN([Priority], LIST("Low","Medium","High"))` as belt-and-braces for bulk/import paths.
8. **Prevent duplicate-row confusion (optional):** none needed — each form save appends a new row, which mirrors AC-4 (repeated submissions create separate tasks). Do **not** add a unique-key constraint on Title.
9. **Test in the preview:** the editor's phone preview runs the app without deploying. Submitting the form appends a row to the Google Sheet — you can watch it appear.
10. **Stop at prototype:** do **not** deploy/publicly share the app (that is outside the assignment's no-backend rule and may prompt plan upgrades).

## Evidence checklist (capture these yourself)

- [ ] Screenshot: AppSheet editor showing the `Tasks` table columns (Title Text, Priority Enum) with their *Valid if* / *Invalid value error* settings.
- [ ] Screenshot: the Form view in the preview.
- [ ] Screenshot: a valid submission accepted and visible in the "All Tasks" view **and** as a new row in the Google Sheet.
- [ ] Screenshot: empty title rejected with the configured error message (AC-2).
- [ ] Screenshot: a 101-character title rejected (AC-2).
- [ ] Screenshot: the priority Enum showing only Low/Medium/High (AC-3).
- [ ] Screenshot: two identical valid submissions producing two distinct rows (AC-4).
- [ ] Screenshot: the list unchanged after a rejected submission (AC-5).

## Acceptance-criteria mapping

| AC | How the platform satisfies it |
|---|---|
| AC-1 valid task created | Form save appends a row with validated Title + Enum Priority |
| AC-2 title rules | *Valid if* `LEN(TRIM([Title]))` between 1 and 100 + error text |
| AC-3 priority rules | Enum limited to the three values; *Valid if* fallback |
| AC-4 duplicates allowed | Plain table append; no uniqueness constraint |
| AC-5 feedback | AppSheet shows the *Invalid value error* inline and blocks the save |

## Limitations and workarounds

- **Trimming on save is not automatic.** *Valid if* validates but doesn't rewrite the value. Workaround: store `TRIM([Title])` via a virtual column used by views, or an app formula on another column; exact trimmed storage may differ from the code version. [unverified]
- **Enum keyboard entry** prevents typing arbitrary priorities by design — stronger than the code version's dropdown (which re-validates in code anyway).
- **Prototype sharing requires accounts.** Anyone you share with needs a Google login; keep it single-user for the assignment.
- **Vendor lock-in / free-tier drift:** free prototype behaviour and limits can change; document the app rather than the platform UI, as UI labels shift between releases.
- **No offline claim:** sync behaviour depends on the plan/device; out of scope here.

## Comparison note for the report

The code version (Task #02) gives exact control over validation, feedback text, and styling, and needs no account. The low-code version is faster to build and mobile-friendly out of the box, but validation nuance (e.g. trimmed storage) fights the platform a little. Both satisfy AC-1…AC-5; the code version makes AC-2's trimming behaviour exactly reproducible, which the low-code version approximates.
