@echo off
rem Gera dist\chapa-rio-futevolei-evento-itch.zip (o Modo Evento para enviar ao itch.io). Rode de novo sempre que mudar o jogo.
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "tools\build-itch-evento.ps1"
echo.
echo O pacote esta na pasta dist. Veja dist\COMO PUBLICAR NO ITCH.txt
pause
