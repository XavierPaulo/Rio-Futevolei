@echo off
rem Gera o executavel Windows do Modo Evento (offline, tela cheia). Antes, se mudou o jogo, rode o Gerar pacote itch.io Evento.bat.
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "tools\exe-evento\build-exe-evento.ps1"
echo.
echo O executavel esta em dist\Chapa Rio Futevolei Evento
pause
