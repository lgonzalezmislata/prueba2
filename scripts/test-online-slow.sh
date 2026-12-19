#!/usr/bin/env bash
# Tests e2e y de integración, con guion. Necesita la app arrancada: no la arranca.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

exigir_app_arrancada

salida=$(mktemp -d)
trap 'rm -rf "$salida"' EXIT
cd "$raiz/front"   # la carpeta del playwright.config.ts
E2E_BASE_URL="$front_url" PLAYWRIGHT_HTML_OPEN=never npx playwright test --output="$salida"
