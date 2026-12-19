# shellcheck shell=bash
# Código común de los scripts que lanza el justfile. Se carga con `source`, no se ejecuta.
# Las variables (back_port, front_port, db_port...) las exporta el justfile (`set export`).

: "${back_port:?Lanza el script con just, que exporta las variables}"
: "${front_port:?Lanza el script con just, que exporta las variables}"

# Datos de los servicios. prueba2 no tiene base de datos.
back_url="http://localhost:${back_port}"
front_url="http://localhost:${front_port}"

# Raíz del proyecto (los scripts están en <raíz>/scripts) y carpeta de logs y pids.
raiz="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
run_dir="$raiz/.run"

# Sale con 0 si alguien escucha en el puerto $1.
# Con `ss` si está y funciona; si no (Git Bash en Windows no lo tiene), intenta conectarse con /dev/tcp de bash.
puerto_ocupado() {
    local salida
    if salida=$(ss -Hltn "sport = :$1" 2>/dev/null); then
        [ -n "$salida" ]
    else
        (exec 3<>"/dev/tcp/localhost/$1") 2>/dev/null
    fi
}

# Sale del script con error si la app no está arrancada.
exigir_app_arrancada() {
    puerto_ocupado "$back_port" || { echo "La app no está arrancada: lanza antes start" >&2; exit 1; }
}

# Para los scripts que aún no tienen código: falla, para que una receta vacía nunca parezca que pasa.
sin_implementar() {
    echo "ERROR: $(basename "$0") no está implementado" >&2
    exit 1
}

# JSON de los servicios, en una línea: es el formato del contrato, no se cambia (ver use-just.md).
# Recibe `running` (true o false) de back y front.
servicios_json() {
    printf '{"services":{"back":{"url":"%s","running":%s},"front":{"url":"%s","running":%s}}}\n' \
        "$back_url" "$1" "$front_url" "$2"
}

# ---- Java ----

# Versión de Java que pide el back (<java.version> de su pom.xml).
java_requerido() {
    sed -n 's|.*<java.version>\([0-9]*\).*|\1|p' "$raiz/back/pom.xml" | head -1
}

# Versión mayor del java que hay en el PATH (o 0 si no hay).
java_mayor() {
    local v
    v=$(java -version 2>&1 | sed -n 's/.*version "\([0-9]*\).*/\1/p' | head -1) || true
    echo "${v:-0}"
}

# Deja en JAVA_HOME y en el PATH un JDK de la versión que pide el back: el del PATH si vale; si no, uno de
# /opt/java (jdk-<versión>*). Si no hay ninguno, acaba mal diciéndolo.
preparar_java() {
    local req actual jdk
    req=$(java_requerido)
    [ -n "$req" ] || { echo "ERROR: no encuentro <java.version> en back/pom.xml" >&2; exit 1; }
    actual=$(java_mayor)
    if [ "$actual" -ge "$req" ] && command -v javac >/dev/null 2>&1; then
        return
    fi
    for jdk in /opt/java/jdk-"$req".* /opt/java/jdk-"$req"; do
        if [ -x "$jdk/bin/javac" ]; then
            export JAVA_HOME="$jdk"
            export PATH="$jdk/bin:$PATH"
            return
        fi
    done
    echo "ERROR: el back pide Java $req, el java del PATH es el $actual y no hay ningún JDK $req en /opt/java" >&2
    exit 1
}

# ---- Front ----

# npm ci si falta node_modules.
preparar_front() {
    if [ ! -d "$raiz/front/node_modules" ]; then
        (cd "$raiz/front" && npm ci)
    fi
}

# ---- Procesos en segundo plano ----
# Cada servicio guarda su pid en .run/<servicio>.pid y su log en .run/<servicio>.log. Se lanza en su propio
# grupo de procesos (setsid), así el pid vale como id del grupo y se para con todos sus hijos.

# Sale con 0 si el pid de .run/$1.pid está vivo.
servicio_vivo() {
    local pid
    pid=$(cat "$run_dir/$1.pid" 2>/dev/null) || return 1
    [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null
}

# Lanza en segundo plano: arrancar_servicio <servicio> <carpeta> <orden...>
arrancar_servicio() {
    local nombre=$1 dir=$2
    shift 2
    mkdir -p "$run_dir"
    (
        cd "$dir"
        setsid nohup "$@" >"$run_dir/$nombre.log" 2>&1 </dev/null &
        echo $! >"$run_dir/$nombre.pid"
    )
}

# Espera a que $2 (una URL) responda HTTP (el código da igual) mientras el servicio $1 siga vivo; $3 son los segundos máximos.
esperar_servicio() {
    local nombre=$1 url=$2 max=$3 i
    for ((i = 0; i < max; i++)); do
        if ! servicio_vivo "$nombre"; then
            echo "ERROR: $nombre ha terminado al arrancar; mira .run/$nombre.log" >&2
            return 1
        fi
        curl -s -o /dev/null --max-time 2 "$url" && return 0
        sleep 1
    done
    echo "ERROR: $nombre no responde en $url tras ${max}s; mira .run/$nombre.log" >&2
    return 1
}

# Para el servicio $1 por su pid (todo su grupo): TERM y, si no acaba en 15 s, KILL.
parar_servicio() {
    local nombre=$1 pid i
    pid=$(cat "$run_dir/$nombre.pid" 2>/dev/null) || return 0
    rm -f "$run_dir/$nombre.pid"
    [ -n "$pid" ] || return 0
    kill -0 "$pid" 2>/dev/null || return 0
    kill -TERM -- "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
    for ((i = 0; i < 15; i++)); do
        kill -0 "$pid" 2>/dev/null || return 0
        sleep 1
    done
    kill -KILL -- "-$pid" 2>/dev/null || kill -KILL "$pid" 2>/dev/null || true
}
