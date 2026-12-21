# Gera o EXECUTÁVEL WINDOWS do Modo Evento (offline, tela cheia, sem barra de endereços nem atalhos de navegador; F5 recarrega).
# Uso: "Gerar executavel Evento.bat" na pasta da 5.2 (ou powershell -ExecutionPolicy Bypass -File tools\exe-evento\build-exe-evento.ps1)
# Parte do pacote dist\chapa-rio-futevolei-evento-itch.zip (gere ele antes com "Gerar pacote itch.io Evento.bat" se mudou o jogo).
# Resultado: dist\Chapa Rio Futevolei Evento (pasta com o .exe) e dist\chapa-rio-futevolei-evento-windows.zip (a mesma pasta zipada).
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = Split-Path -Parent (Split-Path -Parent $here)
$dist = Join-Path $root 'dist'
$zipJogo = Join-Path $dist 'chapa-rio-futevolei-evento-itch.zip'
if (-not (Test-Path $zipJogo)) { throw "Não achei $zipJogo. Rode antes o 'Gerar pacote itch.io Evento.bat'." }
Set-Location $here

# 1. dependências (Electron) — só baixa na primeira vez
if (-not (Test-Path (Join-Path $here 'node_modules\electron'))) { npm install; if ($LASTEXITCODE) { throw 'npm install falhou' } }

# 2. jogo (conteúdo do pacote do Evento) em jogo\
$jogo = Join-Path $here 'jogo'
if (Test-Path $jogo) { Remove-Item $jogo -Recurse -Force }
Add-Type -AssemblyName System.IO.Compression.FileSystem, System.Drawing
[IO.Compression.ZipFile]::ExtractToDirectory($zipJogo, $jogo)

# 3. ícone a partir da logo (PNG 256x256 dentro de um .ico)
$logo = Join-Path $root 'assets\ui\logo-chapa-rio-futevolei.png'
$ico = Join-Path $here 'icone.ico'
if (Test-Path $logo) {
  $src = [Drawing.Image]::FromFile($logo)
  $bmp = New-Object Drawing.Bitmap 256, 256
  $g = [Drawing.Graphics]::FromImage($bmp); $g.InterpolationMode = 'HighQualityBicubic'; $g.Clear([Drawing.Color]::Transparent)
  $k = [Math]::Min(256 / $src.Width, 256 / $src.Height); $w = [int]($src.Width * $k); $h = [int]($src.Height * $k)
  $g.DrawImage($src, [int]((256 - $w) / 2), [int]((256 - $h) / 2), $w, $h); $g.Dispose(); $src.Dispose()
  $ms = New-Object IO.MemoryStream; $bmp.Save($ms, [Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose(); $png = $ms.ToArray()
  $fs = [IO.File]::Create($ico); $bw = New-Object IO.BinaryWriter($fs)
  $bw.Write([UInt16]0); $bw.Write([UInt16]1); $bw.Write([UInt16]1)
  $bw.Write([Byte]0); $bw.Write([Byte]0); $bw.Write([Byte]0); $bw.Write([Byte]0); $bw.Write([UInt16]1); $bw.Write([UInt16]32)
  $bw.Write([UInt32]$png.Length); $bw.Write([UInt32]22); $bw.Write($png); $bw.Dispose()
}

# 5.2: data em que o executável foi gerado (aparece na abertura e no painel do diagnóstico, F9)
Set-Content (Join-Path $here 'build.json') -Encoding ascii -Value ('{"gerado":"' + (Get-Date -Format 'dd/MM/yyyy HH:mm') + '"}')

# 4. empacota (Windows 64 bits)
$nome = 'Chapa Rio Futevolei Evento'
$saida = Join-Path $dist "$nome"
if (Test-Path $saida) { Remove-Item $saida -Recurse -Force }
$tmp = Join-Path $here 'saida'
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
$pargs = @('electron-packager', '.', $nome, '--platform=win32', '--arch=x64', "--out=$tmp", '--overwrite', '--asar',
  '--ignore=^/saida', '--ignore=^/build-exe-evento\.ps1', '--ignore=^/\.gitignore',
  '--app-copyright=Cachorrinho Na Rede Producoes', '--win32metadata.ProductName=Chapa Rio Futevolei Evento',
  '--win32metadata.FileDescription=Chapa Rio Futevolei - Modo Evento')
if (Test-Path $ico) { $pargs += "--icon=$ico" }
npx @pargs
if ($LASTEXITCODE) { throw 'electron-packager falhou' }
Move-Item (Join-Path $tmp "$nome-win32-x64") $saida
Remove-Item $tmp -Recurse -Force
Set-Content (Join-Path $saida 'LEIA-ME.txt') -Encoding utf8 -Value @"
CHAPA RIO FUTEVÔLEI — MODO EVENTO (offline)

Abra "$nome.exe". O jogo abre em tela cheia, sem internet.
F5 recarrega o jogo. Alt+F4 fecha.
Ctrl+Shift+L liga e desliga o modo leve (para computador fraco; ele já abre ligado).
Ctrl+Shift+D abre e fecha o painel do diagnóstico na tela: quadros por segundo ao vivo, placa de vídeo, memória e onde o diagnostico.txt foi gravado.
Ctrl+Shift+T roda o teste de desempenho (uns 50 segundos). Fora isso, nada aparece por cima do jogo.
O diagnostico.txt fica nesta pasta; se o Windows não deixar gravar aqui, fica em %APPDATA%\Chapa Rio Futevolei Evento.
Para levar para outro PC, copie a pasta inteira (o .exe sozinho não funciona).
"@

# 5. ZIP da pasta (para copiar em pendrive / outro PC)
$zipExe = Join-Path $dist 'chapa-rio-futevolei-evento-windows.zip'
if (Test-Path $zipExe) { Remove-Item $zipExe -Force }
[IO.Compression.ZipFile]::CreateFromDirectory($saida, $zipExe, 'Optimal', $true)
Write-Host "OK: $saida\$nome.exe"
Write-Host ("ZIP: {0} ({1:N0} MB)" -f $zipExe, ((Get-Item $zipExe).Length / 1MB))
