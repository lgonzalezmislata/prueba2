# Abre agent-progress en una ventana de terminal nueva.
# Uso: lanzar.ps1 [--herdr] <tareas.md> [argumentos de la app]
#   Sin --herdr: ventana nueva; si el agente está en herdr, vigila su panel.
#   --herdr:     panel de herdr debajo del agente, sin aviso (herdr ya lo da) y sin cambiar el foco.
#   Los argumentos restantes se pasan a la app tal cual (--refresco 2, por ejemplo).
# No cierra los que se hubieran abierto antes.
#
# El equivalente en bash para Linux es lanzar.sh, de esta misma carpeta. Este llama
# al lanzador de Windows de la app: agent-progress/bin/agent-progress.ps1.

$ErrorActionPreference = "Stop"

function error([string]$mensaje) {
    [Console]::Error.WriteLine($mensaje)
    exit 1
}

if ($args.Count -gt 0 -and $args[0] -eq "--herdr") {
    $en_herdr = $true
    $resto = @()
    if ($args.Count -gt 1) { $resto = @($args[1..($args.Count - 1)]) }
} else {
    $en_herdr = $false
    $resto = @($args)
}
if ($resto.Count -lt 1 -or -not (Test-Path $resto[0] -PathType Leaf)) {
    error "Uso: lanzar.ps1 [--herdr] <tareas.md> [argumentos de la app] (no existe: $($resto[0]))"
}
$fichero = (Resolve-Path $resto[0]).Path
$extra = @()
if ($resto.Count -gt 1) { $extra = @($resto[1..($resto.Count - 1)]) }

# La app del kit está al lado de este script; si algún día está instalada en el
# PATH, vale también esa.
$app = Join-Path $PSScriptRoot "agent-progress\bin\agent-progress.ps1"
if (-not (Test-Path $app)) {
    $instalada = Get-Command agent-progress.ps1 -ErrorAction SilentlyContinue
    if ($instalada) { $app = $instalada.Source } else {
        error "Falta agent-progress: ejecuta agent-kit-install.sh --solo-global"
    }
}
$a_mano = "En una terminal: agent-progress.ps1 `"$fichero`" $($extra -join ' ')".TrimEnd()

if ($en_herdr) {
    if (-not (Get-Command herdr -ErrorAction SilentlyContinue) -or -not $env:HERDR_PANE_ID) {
        error "Este agente no está en herdr. $a_mano"
    }
    $carpeta = Split-Path -Parent $fichero
    $bruto = herdr pane split $env:HERDR_PANE_ID --direction down --ratio 0.7 --cwd $carpeta --no-focus
    if ($LASTEXITCODE -ne 0) { error "No se pudo dividir el panel de herdr: $bruto" }
    $panel = ($bruto | ConvertFrom-Json).result.pane.pane_id
    herdr pane rename $panel agent-progress | Out-Null
    $cita = (@($app, $fichero) + $extra | ForEach-Object { "`"$_`"" }) -join " "
    herdr pane run $panel ("powershell -NoProfile -ExecutionPolicy Bypass -File " + $cita) | Out-Null
    herdr pane wait-output $panel --match 'q para salir' --timeout 10000 | Out-Null
    if ($LASTEXITCODE -ne 0) {
        herdr pane read $panel
        error "agent-progress no ha arrancado en el panel $panel"
    }
    "agent-progress abierto en el panel $panel de herdr: $fichero"
    exit 0
}

# La ventana nueva hereda este entorno (en Windows es un proceso hijo), pero el
# panel se le pasa en la orden igual que en Linux: así no depende del entorno.
$orden = @("-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "`"$app`"")
$vigila = ""
if ($env:HERDR_PANE_ID) {
    $orden += @("--panel", $env:HERDR_PANE_ID)
    $vigila = ", vigilando a $env:HERDR_PANE_ID"
}
$orden += "`"$fichero`""
$orden += $extra

function procesos {
    @(Get-CimInstance Win32_Process |
        Where-Object { $_.CommandLine -like "*progreso.py*" } |
        Select-Object -ExpandProperty ProcessId | Sort-Object)
}
$antes = @(procesos)
# Con Windows Terminal como terminal por defecto (lo normal en Windows 11), lanzar
# powershell a pelo no abre una ventana: la sesión se queda escondida, enganchada
# a la ventana de WT que ya estuviera abierta y sin pestaña a la vista. wt -w new
# abre una ventana nueva de verdad, separada, que es lo que se le pide.
if (Get-Command wt.exe -ErrorAction SilentlyContinue) {
    Start-Process wt.exe -ArgumentList (@("-w", "new", "new-tab", "--title", "agent-progress", "powershell") + $orden) | Out-Null
} else {
    Start-Process powershell -ArgumentList $orden | Out-Null
}

# Ha arrancado si aparece un proceso nuevo y sigue vivo un momento después.
$nuevo = $null
foreach ($i in 1..10) {
    Start-Sleep -Milliseconds 500
    $nuevo = @(Compare-Object $antes @(procesos) |
        Where-Object SideIndicator -eq "=>" |
        Select-Object -First 1 -ExpandProperty InputObject)
    if ($nuevo) { break }
}
Start-Sleep -Seconds 1
if (-not $nuevo -or -not (Get-Process -Id $nuevo -ErrorAction SilentlyContinue)) {
    error "agent-progress no ha arrancado en la ventana nueva. $a_mano"
}
"agent-progress abierto en una ventana nueva${vigila}: $fichero"
