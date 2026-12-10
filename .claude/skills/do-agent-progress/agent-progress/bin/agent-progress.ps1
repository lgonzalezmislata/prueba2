# agent-progress — barras de progreso de las tareas de un plan, en la terminal.
#
# El equivalente en bash de esta misma carpeta es agent-progress. Mismos emplazamientos:
# la app (que copia también el instalador desde agent-progress/ del kit) está en
# ~/.local/share/agent-progress/app y, si el Python del sistema no tiene Rich, en
# ~/.local/share/agent-progress/venv hay un entorno que lo tiene (en Windows, el
# python de un venv está en venv\Scripts).
#
#   agent-progress [--refresco SEGUNDOS] [--panel <panel de herdr del agente>] <plan>/tareas.md
#
# Para probar la app del kit sin instalarla:
#   $env:AGENT_PROGRESS_APP = "<kit>/agent-progress"; agent-progress ...

function error([string]$mensaje) {
    [Console]::Error.WriteLine("agent-progress: $mensaje")
    pausa_si_fallo
    exit 1
}

# Si algo falla, que la ventana no se cierre sola: así el error se puede leer.
# (En herdr el panel se queda abierto igualmente, así que ahí no molesta.)
function pausa_si_fallo {
    if (-not [Console]::IsInputRedirected) {
        [Console]::Error.WriteLine("Pulsa Intro para cerrar.")
        [Console]::ReadLine() | Out-Null
    }
}

$datos = if ($env:XDG_DATA_HOME) { Join-Path $env:XDG_DATA_HOME "agent-progress" }
         else { Join-Path $HOME ".local\share\agent-progress" }
$app = if ($env:AGENT_PROGRESS_APP) { $env:AGENT_PROGRESS_APP } else { Join-Path $datos "app" }
$python = Join-Path $datos "venv\Scripts\python.exe"
if (-not (Test-Path $python)) { $python = "python" }

if (-not (Get-Command $python -ErrorAction SilentlyContinue)) { error "falta python3." }
if (-not (Test-Path (Join-Path $app "progreso.py"))) {
    # Sin instalar: la app puede estar en el kit, al lado de este lanzador
    # (<kit>/agent-progress/bin/agent-progress.ps1).
    $en_kit = Join-Path $PSScriptRoot "..\progreso.py"
    if (Test-Path $en_kit) {
        $app = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
    } else {
        error "no está la app ($app). Ejecuta agent-kit-install.sh --solo-global para instalarla."
    }
}

& $python -B (Join-Path $app "progreso.py") @args
$codigo = $LASTEXITCODE
if ($codigo -ne 0) { pausa_si_fallo }
exit $codigo
