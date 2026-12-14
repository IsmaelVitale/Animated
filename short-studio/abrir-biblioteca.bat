@echo off
setlocal
title Short Studio - Abrir Biblioteca Visual

cd /d "%~dp0"

netstat -ano | findstr ":4173 " | findstr "LISTENING" >nul
if %errorlevel% neq 0 (
  echo Iniciando servidor local Short Studio na porta 4173...
  start "Short Studio Preview Server" /min cmd /c "cd /d "%~dp0" && node tools\preview-server.mjs"
  timeout /t 1 /nobreak >nul
) else (
  echo Servidor Short Studio ja esta ativo na porta 4173.
)

start "" "http://127.0.0.1:4173/references/visual-library.html"
endlocal
