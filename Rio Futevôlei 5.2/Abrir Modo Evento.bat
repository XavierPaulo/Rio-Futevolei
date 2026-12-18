@echo off
rem Rio Futevolei 5.0 - Modo Evento: liga o servidor do jogo e abre o jogo no Modo Evento (so a Exibicao, 4 atletas).
rem Deixe esta janela aberta enquanto usa o jogo e os editores. Para desligar, feche a janela.
cd /d "%~dp0"
start "" cmd /c "timeout /t 2 >nul & start http://localhost:8770/?evento"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1" -Port 8770
pause
