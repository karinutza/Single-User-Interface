# Opening locally-installed Windows apps from the portal

Portal entries open their **Target URL** in the browser. A normal `http(s)` URL
opens a web page; to open an app installed on the user's Windows machine you use a
**custom URI scheme** (e.g. `payrollapp://`). The browser hands the scheme to
Windows, which launches the registered program.

## Decision: does the app already have a scheme?

1. **Yes — it ships its own scheme.** Just set the entry's **Target URL** to it in
   the admin panel. No script needed.

   | App        | Scheme example          |
   |------------|-------------------------|
   | Slack      | `slack://`              |
   | Microsoft Teams | `msteams://`       |
   | Zoom       | `zoommtg://`            |
   | Spotify    | `spotify://`            |

   To discover an app's scheme: check the vendor docs, or look under
   `HKEY_CLASSES_ROOT` in `regedit` for keys that contain a `URL Protocol` value.

2. **No — it's an internal `.exe` with no scheme.** Register one with the script.

## Registering a scheme for an `.exe`

Per-user (no admin rights), run in PowerShell from this folder:

```powershell
.\register-app-scheme.ps1 -Scheme payrollapp -ExePath "C:\Apps\Payroll\payroll.exe"
```

Machine-wide for all users (run from an **Administrator** PowerShell):

```powershell
.\register-app-scheme.ps1 -Scheme payrollapp -ExePath "C:\Apps\Payroll\payroll.exe" -AllUsers
```

Then set the entry's **Target URL** to `payrollapp://open` in the admin panel.

To unregister: `.\register-app-scheme.ps1 -Scheme payrollapp -Remove`
(add `-AllUsers` if it was registered machine-wide).

- **Per-user** registration must be run once per Windows user profile.
- **Machine-wide** (`-AllUsers`) covers everyone on the machine but needs admin.

## Expected: the browser asks "Open <App>?"

The first time someone clicks a custom-scheme link, the browser shows a one-time
**"Open <App>?"** confirmation. This is the browser's security model — it can't and
shouldn't be suppressed. Ticking "Always allow" makes it silent afterwards.

## If the app won't start with the URI as an argument

The script passes the full clicked URI to the program as an argument (`"%1"`).
Most apps ignore an unknown argument and just launch. If a particular app errors,
re-register it without the argument: edit the registered `shell\open\command` value
to drop the trailing ` "%1"` so it reads just `"C:\Apps\Payroll\payroll.exe"`.
