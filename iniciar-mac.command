#!/bin/bash
# Mi Cantón Market: inicio en macOS (doble clic en Finder) o Linux (bash iniciar-mac.command)
cd "$(dirname "$0")" || exit 1

echo ""
echo "  =========================================="
echo "    Mi Cantón Market - inicio en macOS"
echo "  =========================================="
echo ""

if ! command -v node >/dev/null 2>&1; then
  echo "  [!] No se encontró Node.js."
  echo "      Instálelo desde https://nodejs.org (versión LTS) o con Homebrew: brew install node"
  open "https://nodejs.org/es/download" 2>/dev/null
  read -r -p "  Presione Enter para salir..."
  exit 1
fi

echo "  Node.js detectado: $(node -v) (se requiere 20.19 o superior)"

if [ ! -f "node_modules/.modules.yaml" ]; then
  echo "  Instalando dependencias por primera vez, esto puede tardar unos minutos..."
  npx --yes pnpm@10.34.10 install || { echo "  [!] Falló la instalación de dependencias."; read -r -p "  Presione Enter para salir..."; exit 1; }
fi

if [ ! -f ".env" ]; then
  echo "  No hay archivo .env: la aplicación se abrirá en MODO DEMO con datos de ejemplo."
fi

echo ""
echo "  Abriendo http://localhost:5173 en su navegador..."
echo "  Para detener la aplicación presione Ctrl+C o cierre esta ventana."
echo ""
npx --yes pnpm@10.34.10 start
