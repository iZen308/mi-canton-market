@echo off
chcp 65001 >nul
title Mi Canton Market
cd /d "%~dp0"

echo.
echo  ==========================================
echo    Mi Canton Market - inicio en Windows
echo  ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo  [!] No se encontro Node.js.
  echo      Instale la version LTS desde https://nodejs.org y vuelva a ejecutar este archivo.
  echo.
  start "" "https://nodejs.org/es/download"
  pause
  exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODEVER=%%v
echo  Node.js detectado: %NODEVER% (se requiere 20.19 o superior)

if not exist "node_modules\.modules.yaml" (
  echo  Instalando dependencias por primera vez, esto puede tardar unos minutos...
  call npx --yes pnpm@10.34.10 install
  if errorlevel 1 (
    echo  [!] Fallo la instalacion de dependencias.
    pause
    exit /b 1
  )
)

if not exist ".env" (
  echo  No hay archivo .env: la aplicacion se abrira en MODO DEMO con datos de ejemplo.
)

echo.
echo  Abriendo http://localhost:5173 en su navegador...
echo  Para detener la aplicacion cierre esta ventana o presione Ctrl+C.
echo.
call npx --yes pnpm@10.34.10 start
pause
