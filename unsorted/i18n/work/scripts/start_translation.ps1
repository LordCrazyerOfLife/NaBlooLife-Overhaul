# Arranca la traduccion automatica desacoplada de esta terminal.
# Uso: powershell.exe -NoProfile -ExecutionPolicy Bypass -File start_translation.ps1
$ErrorActionPreference = "Stop"
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$py = (Get-Command python).Source
$script = Join-Path $Here "mt_all.py"
$logDir = Join-Path (Split-Path -Parent $Here) "logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$out = Join-Path $logDir "supervisor.log"
$err = Join-Path $logDir "supervisor.err.log"
$p = Start-Process -FilePath $py -ArgumentList @("-u", "-I", "`"$script`"", "--langs", "es,pt,fr,id", "--threads", "1", "--rounds", "4") `
    -WorkingDirectory $Here -WindowStyle Hidden -PassThru `
    -RedirectStandardOutput $out -RedirectStandardError $err
Write-Output ("iniciado pid " + $p.Id + " log " + $out)
