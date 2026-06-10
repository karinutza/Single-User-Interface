# Open locally-installed Windows apps from the portal

**Date:** 2026-06-10
**Status:** Approved (brainstorming)
**Context:** Handoff today. Some entries point at Windows apps installed on the
user's machine, which an `http(s)` URL cannot launch. The fix is custom URI
schemes: the browser hands a `scheme://...` URL to Windows, which routes it to a
registered executable.

## Problem

Entries open via `<a href={entry.targetUrl} target="_blank">`. A normal URL opens
a web page; there is no way to open a locally-installed Windows application. We
need locally-installed apps to be launchable from the portal, for today's
handoff, in a way the next owner can repeat without touching code.

## Key facts that shape the solution

- Browsers already hand off custom URI schemes (`slack://`, `zoommtg://`,
  `payrollapp://`, ...) to the OS automatically. The web app needs almost no
  change — the real work is registering the scheme on Windows.
- The launch mechanism is **auth-independent**: browser → Windows registry →
  `.exe`. It never touches the portal session or token. It works for logged-in,
  logged-out, and anonymous users identically.
- Anonymous browsing already works today: the `routes/_authenticated/` guard is a
  no-op (`() => <Outlet />`), and `GET /api/entries` + `GET /api/entries/:id` are
  public (no `requireAuth`). So no auth changes are needed or in scope.
- "A mix" of target apps: some already ship a URI scheme (no work beyond setting
  `targetUrl`); some are internal `.exe`s with no scheme (need registration).

## Components

### 1. PowerShell registration script — `scripts/windows/register-app-scheme.ps1`

Registers or removes a custom URI scheme → executable mapping in the Windows
registry.

Usage:

```powershell
# Per-user (default, no admin rights needed)
.\register-app-scheme.ps1 -Scheme payrollapp -ExePath "C:\Apps\Payroll\payroll.exe"

# Machine-wide (all users, requires running as administrator)
.\register-app-scheme.ps1 -Scheme payrollapp -ExePath "C:\Apps\Payroll\payroll.exe" -AllUsers

# Unregister
.\register-app-scheme.ps1 -Scheme payrollapp -Remove
```

Parameters:

| Param          | Required | Notes |
|----------------|----------|-------|
| `-Scheme`      | yes      | Lowercase letters/digits only; no `://`. Validated. |
| `-ExePath`     | yes (unless `-Remove`) | Must exist on disk. Validated. |
| `-DisplayName` | no       | Defaults to the scheme name. |
| `-AllUsers`    | no (switch) | Writes to `HKLM` instead of `HKCU`; requires elevation. |
| `-Remove`      | no (switch) | Deletes the scheme's registry key. |

Behavior:

- Registers the standard protocol-handler keys under
  `HK{CU,LM}\Software\Classes\<scheme>`:
  - default value `URL:<DisplayName>`,
  - empty `URL Protocol` value (the flag that marks it a URL scheme),
  - `shell\open\command` default value = `"<ExePath>" "%1"`. `%1` passes the full
    clicked URI to the exe; apps that ignore the argument still just launch.
- Default registry hive is `HKCU` (per-user, no admin). `-AllUsers` switches to
  `HKLM`; if not elevated, the script errors with a clear "run as administrator"
  message instead of failing obscurely.
- Idempotent (re-running updates in place).
- On success, prints a confirmation and a one-line "test it" hint.
- `-Remove` deletes the scheme key (per-user or machine-wide per `-AllUsers`).

### 2. Handoff doc — `scripts/windows/README.md`

- Decision tree: *does the target app already expose a URI scheme?*
  - Yes → just set the entry's `targetUrl` to `scheme://...` in the admin panel.
    No script needed.
  - No → run `register-app-scheme.ps1` on each machine, then set `targetUrl` to
    the scheme you chose.
- Short table of common apps with built-in schemes (Slack `slack://`,
  Teams `msteams://`, Zoom `zoommtg://`, ...) and how to discover an app's scheme.
- The one-time browser **"Open <App>?"** confirmation dialog — expected, cannot
  and should not be suppressed (browser security); silent after "always allow".
- How per-user vs machine-wide registration differ, and when to use `-AllUsers`.

### 3. Frontend tweak — centralize entry-open

Add `frontend/src/features/entries/openEntry.ts` exporting one helper used by
every entry card (dashboard, department page, favorites modal, search results),
replacing the per-anchor inline `onClick`:

- Always log usage exactly as today (preserves anonymous `optionalAuth` logging).
- If `targetUrl` is `http`/`https` → open in a new tab as today.
- Otherwise (any custom scheme) → `e.preventDefault()` and set
  `window.location.href = targetUrl`. The browser intercepts the scheme and hands
  it to Windows; the page stays put and **no blank `about:blank` tab** is left
  behind (which `target="_blank"` would create for a non-web scheme).

Anchors remain `<a>` so `http` entries keep middle-click / open-in-new-tab.

## Out of scope (unchanged)

Backend, DB schema, the `Entry` model, the `targetUrl` field, and all auth. A
scheme URL is just a string stored in `targetUrl`.

## Testing

- **Script (manual, on Windows):** register a scheme pointing at a known exe
  (e.g. `notepad.exe`), click a test `<a href="myscheme://x">`, confirm it
  launches; run `-Remove`, confirm the registry key is gone. Verify `-AllUsers`
  without elevation gives the clear error.
- **Frontend (unit):** `openEntry` — an `http` URL calls `window.open`; a custom
  scheme calls `preventDefault` and sets `location.href`; both log usage.

## Risks / notes

- The browser confirmation prompt is unavoidable by design — documented, not a
  bug.
- Per-user registration must be repeated per Windows user profile; `-AllUsers`
  covers a whole machine but needs admin. The README explains the trade-off.
- `%1` hands the raw URI to the exe; if a target app chokes on an unknown
  argument the README notes to register it without `%1` (launch-only) as a
  fallback.
