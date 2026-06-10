<#
.SYNOPSIS
  Register (or remove) a custom URL protocol scheme that launches a local Windows app,
  so the Single User Interface portal can open it from a browser link.
.DESCRIPTION
  Writes the standard Windows protocol-handler registry keys. Per-user by default
  (HKCU, no admin rights). Use -AllUsers for a machine-wide install (HKLM, requires
  an elevated/Administrator PowerShell). Use -Remove to unregister.
.EXAMPLE
  .\register-app-scheme.ps1 -Scheme payrollapp -ExePath "C:\Apps\Payroll\payroll.exe"
.EXAMPLE
  .\register-app-scheme.ps1 -Scheme payrollapp -ExePath "C:\Apps\Payroll\payroll.exe" -AllUsers
.EXAMPLE
  .\register-app-scheme.ps1 -Scheme payrollapp -Remove
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [ValidatePattern('^[a-z][a-z0-9]*$')]
  [string]$Scheme,

  [string]$ExePath,
  [string]$DisplayName,
  [switch]$AllUsers,
  [switch]$Remove
)

$ErrorActionPreference = 'Stop'

$hive     = if ($AllUsers) { 'HKLM' } else { 'HKCU' }
$basePath = "${hive}:\Software\Classes\$Scheme"

function Test-Admin {
  $id = [Security.Principal.WindowsIdentity]::GetCurrent()
  $p  = New-Object Security.Principal.WindowsPrincipal($id)
  return $p.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

if ($AllUsers -and -not (Test-Admin)) {
  throw "-AllUsers writes to HKLM and requires elevation. Re-run from an Administrator PowerShell."
}

if ($Remove) {
  if (Test-Path $basePath) {
    Remove-Item -Path $basePath -Recurse -Force
    Write-Host "Removed scheme '$Scheme://' from $hive." -ForegroundColor Green
  } else {
    Write-Host "Scheme '$Scheme://' was not registered in $hive. Nothing to do." -ForegroundColor Yellow
  }
  return
}

if (-not $ExePath) {
  throw "-ExePath is required when registering (omit it only with -Remove)."
}
if (-not (Test-Path -LiteralPath $ExePath -PathType Leaf)) {
  throw "Executable not found: $ExePath"
}

$exeFull = (Resolve-Path -LiteralPath $ExePath).Path
if (-not $DisplayName) { $DisplayName = $Scheme }

# Scheme root key. The empty "URL Protocol" value is the flag that marks it a URL scheme.
New-Item -Path $basePath -Force | Out-Null
Set-ItemProperty -Path $basePath -Name '(default)'    -Value "URL:$DisplayName"
Set-ItemProperty -Path $basePath -Name 'URL Protocol' -Value ''

# shell\open\command. %1 receives the full clicked URI; the exe still launches even if
# it ignores the argument. For an app that chokes on the arg, drop the trailing "%1".
$cmdPath = "$basePath\shell\open\command"
New-Item -Path $cmdPath -Force | Out-Null
Set-ItemProperty -Path $cmdPath -Name '(default)' -Value "`"$exeFull`" `"%1`""

Write-Host "Registered '$Scheme://' -> `"$exeFull`" `"%1`" in $hive." -ForegroundColor Green
Write-Host "Set an entry's Target URL to '$Scheme://open' in the admin panel, then click it to test." -ForegroundColor Cyan
