# Opening locally-installed Windows apps from the portal

## What this is for

In the portal, each tool ("entry") has a **Target URL**. When someone clicks the
tool, the browser opens that URL.

- A normal web address like `https://...` opens a **web page** — that already works.
- But you can't open a program **installed on the user's PC** (say, an internal
  payroll app) with a web address.

To open an installed program, the Target URL uses a **custom scheme** that looks
like `payrollapp://` instead of `https://`. When clicked, the browser hands it to
Windows, and Windows starts the matching program.

This folder gives you everything to set that up:

- `register-app-scheme.ps1` — a small script that teaches Windows which program a
  scheme should open.
- this guide.

---

## Step 0 — First ask: does the app already have a scheme?

Many well-known apps already understand their own scheme, so **you don't need the
script at all** — you just set the Target URL in the admin panel and you're done.

| App             | Set the Target URL to |
|-----------------|-----------------------|
| Slack           | `slack://`            |
| Microsoft Teams | `msteams://`          |
| Zoom            | `zoommtg://`          |
| Spotify         | `spotify://`          |

How to find out if an app has one: check the software vendor's documentation, or
search the app's name + "URL scheme" / "URI protocol".

**If the app has a scheme → skip the script. Just set the Target URL and test it.**

**If it's an internal program with no scheme (a plain `.exe`) → use the script below.**

---

## Step-by-step: register a scheme for an `.exe`

You'll do this **once on each PC** that needs to open the program. (To do it for a
whole company at once, see *Enterprise deployment* near the end.)

### 1. Find the program's full path

Right-click the program's shortcut → **Properties** → copy the **Target** field. It
looks something like:

```
C:\Apps\Payroll\payroll.exe
```

### 2. Choose a scheme name

Pick a short, lowercase name with no spaces — e.g. `payrollapp`. This is what you'll
put in the Target URL later (`payrollapp://`).

### 3. Open PowerShell in this folder

1. In File Explorer, open the folder that contains `register-app-scheme.ps1`.
2. Click the address bar, type `powershell`, and press **Enter**.

   A blue PowerShell window opens, already pointing at this folder.

### 4. Run the command

Copy this line, **replace the two values** with your scheme name and your program
path, and paste it into the PowerShell window, then press **Enter**:

```powershell
powershell -ExecutionPolicy Bypass -File .\register-app-scheme.ps1 -Scheme payrollapp -ExePath "C:\Apps\Payroll\payroll.exe"
```

> **Why the `-ExecutionPolicy Bypass` part?** By default Windows blocks running
> scripts. Starting the command that way lets this one script run without changing
> any system-wide setting. Keep the quotes around the path — paths often contain
> spaces.

If it worked, you'll see a green line like:

```
Registered 'payrollapp://' -> "C:\Apps\Payroll\payroll.exe" "%1" in HKCU.
```

`HKCU` means it was set up **for the current Windows user only** — which needs no
administrator rights. (To set it up for *every* user on the PC, see step 6.)

### 5. Point the portal entry at the scheme

In the portal's admin panel, edit the tool and set its **Target URL** to your
scheme followed by anything (the text after `://` doesn't matter, but it can't be
empty):

```
payrollapp://open
```

Save, then click the tool in the portal. The program should launch. (The first
click shows a browser confirmation — see *The browser will ask "Open …?"* below.)

### 6. (Optional) Install it for everyone on the PC

If the PC is shared and you want **all** Windows users to be able to open it, add
`-AllUsers` — but you must run PowerShell **as Administrator** for this:

1. Click Start, type `PowerShell`.
2. Right-click **Windows PowerShell** → **Run as administrator**.
3. Navigate to this folder and run:

```powershell
cd "C:\path\to\scripts\windows"
powershell -ExecutionPolicy Bypass -File .\register-app-scheme.ps1 -Scheme payrollapp -ExePath "C:\Apps\Payroll\payroll.exe" -AllUsers
```

You'll see `... in HKLM.` on success (`HKLM` = the whole machine). If you forget to
run as administrator, the script tells you so instead of failing silently.

---

## Undoing it (remove a scheme)

```powershell
powershell -ExecutionPolicy Bypass -File .\register-app-scheme.ps1 -Scheme payrollapp -Remove
```

Add `-AllUsers` (as administrator) if you originally installed it for everyone.

---

## The browser will ask "Open …?"

The **first time** someone clicks a custom-scheme link, the browser shows a
one-time confirmation like **"Open PayrollApp?"**. This is a built-in browser
safety check — it can't (and shouldn't) be turned off per-app. If the user ticks
**"Always allow"**, it won't ask again on that PC.

> In a managed company environment you can suppress this prompt centrally with a
> browser policy — see *Enterprise deployment*.

---

## Troubleshooting

**"...cannot be loaded because running scripts is disabled on this system."**
You ran the script without the `-ExecutionPolicy Bypass` prefix shown above. Use
the full command exactly as written.

**Nothing happens when I click the portal link.**
- Confirm the scheme in the Target URL matches the one you registered (e.g. both
  `payrollapp`).
- Re-run step 4 and check for the green "Registered" line.

**The browser opens the link but the program shows an error.**
The script passes the clicked link to the program as a startup argument (`"%1"`).
Most programs ignore it and just open. A few don't like it. To launch the program
*without* passing the link, register it without the argument: open `regedit`, go to
`HKEY_CURRENT_USER\Software\Classes\<scheme>\shell\open\command`, and change the
value from `"C:\...\app.exe" "%1"` to just `"C:\...\app.exe"`.

---

## Enterprise deployment (GPO / Intune)

On a managed company fleet you don't run the script on each PC by hand — you push
the setup centrally. Best options, in order:

### Option A — Group Policy *Registry Preferences* (recommended, declarative)

Push the registry keys directly, no script needed. In the Group Policy Management
Editor: **Computer Configuration → Preferences → Windows Settings → Registry**, and
create these values:

| Key | Value name | Value |
|-----|-----------|-------|
| `HKLM\Software\Classes\payrollapp` | *(Default)* | `URL:payrollapp` |
| `HKLM\Software\Classes\payrollapp` | `URL Protocol` | *(empty string)* |
| `HKLM\Software\Classes\payrollapp\shell\open\command` | *(Default)* | `"C:\Apps\Payroll\payroll.exe" "%1"` |

This **re-applies on every policy refresh**, so it self-heals if a user deletes it,
and it's fully auditable in GPMC. This is the most robust choice for a fleet.

### Option B — Group Policy *Startup Script*

Prefer maintaining one script over several registry items? Add
`register-app-scheme.ps1` as a **Computer Startup script**
(**Computer Configuration → Policies → Windows Settings → Scripts → Startup**).
Startup scripts run as the SYSTEM account (already elevated), so pass `-AllUsers`
and it installs machine-wide for everyone, once per PC.

For a per-user install scoped to certain groups, use a **User Logon script**
(without `-AllUsers`) and target it with GPO security filtering.

### Option C — Intune (cloud-managed instead of on-prem AD)

Ship the same registry keys via an Intune **Settings catalog / configuration
profile**, or run `register-app-scheme.ps1` as a **platform/remediation script** or
**Win32 app**.

### Also push: silence the "Open …?" prompt for your portal

Managed Edge and Chrome support a policy, **`AutoLaunchProtocolsFromOrigins`**, that
auto-launches named schemes from a trusted site with **no confirmation dialog**.
Via the Edge/Chrome ADMX templates, push a value like:

```json
[{ "protocol": "payrollapp", "allowed_origins": ["https://portal.yourcompany.com"] }]
```

With that in place, clicking a portal entry opens the app silently for every
managed user — turning the one-time prompt into a non-issue inside your network.
