# Gera o pacote do MODO EVENTO para o itch.io (HTML5): dist\chapa-rio-futevolei-evento-itch.zip
# Uso: powershell -ExecutionPolicy Bypass -File tools\build-itch-evento.ps1  (ou "Gerar pacote itch.io Evento.bat")
#
# Igual ao tools\build-itch.ps1 (mesmas conferências e mesmo ZIP com "/"), com três diferenças:
#  - o index.html do ZIP abre sempre no Modo Evento (põe ?evento no endereço), com título "Chapa Rio Futevôlei";
#  - nome do pacote: chapa-rio-futevolei-evento-itch.zip;
#  - de assets\ só entram os arquivos usados pelo jogo (citados em src\ ou nos .css); versões antigas que os
#    editores deixaram na pasta ficam de fora.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$include = @('index.html', 'styles.css', 'styles-rio.css', 'styles-pordosol.css', 'src', 'vendor', 'assets')
$dist = Join-Path $root 'dist'
$zipPath = Join-Path $dist 'chapa-rio-futevolei-evento-itch.zip'

# 1. arquivos que entram
$files = foreach ($item in $include) {
  $p = Join-Path $root $item
  if (Test-Path $p -PathType Leaf) { Get-Item $p } else { Get-ChildItem $p -Recurse -File }
}
$rel = { param($f) $f.FullName.Substring($root.Length + 1).Replace('\', '/') }

# só os assets citados no código/estilos
$codigo = ($files | Where-Object { $_.Extension -in '.js', '.css', '.html' -and (& $rel $_) -notlike 'vendor/*' } | ForEach-Object { [IO.File]::ReadAllText($_.FullName) }) -join "`n"
$fora = @($files | Where-Object { (& $rel $_) -like 'assets/*' -and -not $codigo.Contains($_.Name) })
$files = @($files | Where-Object { $fora -notcontains $_ })
if ($fora.Count) { Write-Host ("{0} arquivos de assets sem uso ficaram de fora" -f $fora.Count) }

# 2. conferências
$problems = @()
foreach ($f in $files | Where-Object { $_.Extension -in '.js', '.html', '.css' }) {
  $text = [IO.File]::ReadAllText($f.FullName)
  if ($text -match "(from\s+|import\(\s*|src=|href=|url\()\s*['""]?/[^/]") { $problems += "caminho absoluto em $(& $rel $f)" }
  if ($text -match "https?://(cdn|fonts|unpkg)") { $problems += "endereço externo em $(& $rel $f)" }
  foreach ($m in [regex]::Matches($text, "(?:from\s+|import\s+)['""](\.{1,2}/[^'""]+)['""]")) {
    $target = [IO.Path]::GetFullPath((Join-Path $f.DirectoryName $m.Groups[1].Value))
    if (-not (Test-Path $target)) { $problems += "import não encontrado: $($m.Groups[1].Value) em $(& $rel $f)"; continue }
    $dirReal = (Get-ChildItem (Split-Path $target) | Where-Object { $_.Name -ieq (Split-Path $target -Leaf) }).Name
    if ($dirReal -cne (Split-Path $target -Leaf)) { $problems += "maiúsculas diferentes: $($m.Groups[1].Value) em $(& $rel $f)" }
  }
}
if ($problems.Count) { $problems | ForEach-Object { Write-Host "ERRO: $_" -ForegroundColor Red }; exit 1 }
if ($files.Count -ge 1000) { Write-Host "ERRO: mais de 1.000 arquivos" -ForegroundColor Red; exit 1 }

# 3. index.html do evento (abre sempre no Modo Evento)
$index = [IO.File]::ReadAllText((Join-Path $root 'index.html'))
$index = $index.Replace('<title>Rio Futevôlei</title>', '<title>Chapa Rio Futevôlei</title>')
$index = $index.Replace('<b style="font-size:34px">RIO FUTEVÔLEI</b>', '<b style="font-size:34px">CHAPA RIO FUTEVÔLEI</b>')
$redir = @"
  <!-- pacote itch.io do Modo Evento: abre sempre no Modo Evento (o jogo liga o modo pelo ?evento do endereço) -->
  <script>(function () { try { if (!new URLSearchParams(location.search).has('evento')) history.replaceState(null, '', location.pathname + (location.search ? location.search + '&evento' : '?evento') + location.hash); } catch (e) { } })();</script>
  <script type="importmap">
"@
$i = $index.IndexOf('  <script type="importmap">')
if ($i -lt 0) { Write-Host 'ERRO: não achei o importmap no index.html' -ForegroundColor Red; exit 1 }
$index = $index.Substring(0, $i) + $redir.Replace("`r`n", "`n") + $index.Substring($i + '  <script type="importmap">'.Length)

# 4. ZIP com separador "/"
New-Item -ItemType Directory -Force $dist | Out-Null
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::Open($zipPath, 'Create')
try {
  foreach ($f in $files) {
    $r = & $rel $f
    if ($r -eq 'index.html') {
      $e = $zip.CreateEntry('index.html', 'Optimal')
      $w = New-Object IO.StreamWriter($e.Open(), (New-Object Text.UTF8Encoding($false)))
      try { $w.Write($index) } finally { $w.Dispose() }
    } else {
      [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $r, 'Optimal') | Out-Null
    }
  }
} finally { $zip.Dispose() }

$size = (Get-Item $zipPath).Length
$total = ($files | Measure-Object Length -Sum).Sum
Write-Host ("OK: {0} arquivos, {1:N1} MB descompactado, ZIP com {2:N1} MB" -f $files.Count, ($total / 1MB), ($size / 1MB))
Write-Host "Pacote: $zipPath"
