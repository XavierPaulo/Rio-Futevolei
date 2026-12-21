# Gera o pacote do MODO EVENTO para o itch.io (HTML5): dist\chapa-rio-futevolei-evento-itch.zip
# Uso: powershell -ExecutionPolicy Bypass -File tools\build-itch-evento.ps1  (ou "Gerar pacote itch.io Evento.bat")
#
# Igual ao tools\build-itch.ps1 (mesmas conferências e mesmo ZIP com "/"), com estas diferenças:
#  - o index.html do ZIP liga window.SO_EVENTO: ali só existe o Modo Evento (mudar o endereço não abre outra coisa), com
#    título "Chapa Rio Futevôlei";
#  - nome do pacote: chapa-rio-futevolei-evento-itch.zip;
#  - 5.2: o Modo História, os bairros e o Campeonato ficam de fora. No código (.js e .css) sai o que está marcado como só do
#    jogo completo — os blocos entre "// <completo>" e "// </completo>" (/* */ no CSS) e as linhas terminadas em
#    "// @completo" — e as linhas "// @evento: ..." passam a valer. De src\ só entram os módulos que o jogo carrega a
#    partir de src\abre.js; dos textos (src\data\textos.js) saem os grupos do Campeonato e da História;
#  - de assets\ só entram os arquivos usados pelo jogo (citados no que sobrou de src\ ou nos .css); versões antigas que os
#    editores deixaram na pasta ficam de fora.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$dist = Join-Path $root 'dist'
$zipPath = Join-Path $dist 'chapa-rio-futevolei-evento-itch.zip'

# 1. código do Evento: caminho → texto já sem o que é só do jogo completo
$rel = { param($f) $f.FullName.Substring($root.Length + 1).Replace('\', '/') }
function Get-TextoEvento([string]$t) {
  $t = $t.Replace("`r`n", "`n")
  $t = [regex]::Replace($t, '(?ms)^[ \t]*(?://|/\*) <completo>.*?^[ \t]*(?://|/\*) </completo>[^\n]*\n', '')
  $t = [regex]::Replace($t, '(?m)^.*// @completo[ \t]*\n', '')
  return [regex]::Replace($t, '(?m)^([ \t]*)// @evento: ', '$1')
}
$problems = @()
$textos = @{}
# módulos de src\ que o Evento carrega, a partir da porta de entrada
$importa = '(?:\bfrom\s+|\bimport\s*\(\s*|\bimport\s+)[''"](\.{1,2}/[^''"]+)[''"]'
$fila = New-Object System.Collections.Queue; $fila.Enqueue('src/abre.js')
while ($fila.Count) {
  $r = $fila.Dequeue()
  if ($textos.ContainsKey($r)) { continue }
  $p = Join-Path $root $r
  $textos[$r] = Get-TextoEvento ([IO.File]::ReadAllText($p))
  if ($r -eq 'src/data/textos.js') {
    # grupos que só o Campeonato e o Modo História usam (o arquivo é regravado pelo editor sempre com este recuo)
    $textos[$r] = [regex]::Replace($textos[$r], '(?ms)^    \{\n      "id": "(?:campeonato|historia\w*)",.*?^    \},\n', '')
  }
  foreach ($m in [regex]::Matches($textos[$r], $importa)) {
    $alvo = [IO.Path]::GetFullPath((Join-Path (Split-Path $p) $m.Groups[1].Value))
    if (-not (Test-Path $alvo)) { $problems += "import não encontrado: $($m.Groups[1].Value) em $r"; continue }
    $dirReal = (Get-ChildItem (Split-Path $alvo) | Where-Object { $_.Name -ieq (Split-Path $alvo -Leaf) }).Name
    if ($dirReal -cne (Split-Path $alvo -Leaf)) { $problems += "maiúsculas diferentes: $($m.Groups[1].Value) em $r" }
    $fila.Enqueue($alvo.Substring($root.Length + 1).Replace('\', '/'))
  }
}
foreach ($c in 'styles.css', 'styles-rio.css', 'styles-pordosol.css') { $textos[$c] = Get-TextoEvento ([IO.File]::ReadAllText((Join-Path $root $c))) }

# 2. arquivos que entram: o código acima, index.html, vendor\ e os assets citados
$codigo = ($textos.Values) -join "`n"
$todos = @(Get-ChildItem (Join-Path $root 'assets') -Recurse -File)
$usados = @($todos | Where-Object { $codigo.Contains($_.Name) })
if ($todos.Count -ne $usados.Count) { Write-Host ("{0} arquivos de assets sem uso no Evento ficaram de fora" -f ($todos.Count - $usados.Count)) }
$files = @(Get-Item (Join-Path $root 'index.html')) + @($textos.Keys | Sort-Object | ForEach-Object { Get-Item (Join-Path $root $_) }) + @(Get-ChildItem (Join-Path $root 'vendor') -Recurse -File) + $usados

# conferências
foreach ($r in $textos.Keys) {
  $text = $textos[$r]
  if ($r -match '^src/(story/|camp\.js|teaser|mp4mux|ui/campUI|data/teaser)') { $problems += "o Evento ainda carrega $r (falta marcar com <completo> quem importa)" }
  if ($text -match '(?m)^[ \t]*(?://|/\*) </?completo>') { $problems += "marca <completo> sem par em $r" }
  if ($text -match "(from\s+|import\(\s*|src=|href=|url\()\s*['""]?/[^/]") { $problems += "caminho absoluto em $r" }
  if ($text -match "https?://(cdn|fonts|unpkg)") { $problems += "endereço externo em $r" }
  # cada nome importado precisa existir no arquivo importado
  foreach ($m in [regex]::Matches($text, '(?s)import\s*\{([^}]*)\}\s*from\s*[''"](\.{1,2}/[^''"]+)[''"]')) {
    $alvo = [IO.Path]::GetFullPath((Join-Path (Split-Path (Join-Path $root $r)) $m.Groups[2].Value)).Substring($root.Length + 1).Replace('\', '/')
    if (-not $textos.ContainsKey($alvo)) { continue }
    $exporta = ([regex]::Matches($textos[$alvo], '(?m)^export\b.*$') | ForEach-Object { $_.Value }) -join "`n"
    foreach ($n in $m.Groups[1].Value -split ',') {
      $n = ($n -replace '(?s)\s+as\s+.*$', '').Trim()
      if ($n -and $exporta -cnotmatch "\b$([regex]::Escape($n))\b") { $problems += "$r importa '$n', que $alvo não exporta" }
    }
  }
}
if ($problems.Count) { $problems | Sort-Object -Unique | ForEach-Object { Write-Host "ERRO: $_" -ForegroundColor Red }; exit 1 }
if ($files.Count -ge 1000) { Write-Host "ERRO: mais de 1.000 arquivos" -ForegroundColor Red; exit 1 }

# 3. index.html do evento (só o Modo Evento)
$index = [IO.File]::ReadAllText((Join-Path $root 'index.html'))
$index = $index.Replace('<title>Rio Futevôlei</title>', '<title>Chapa Rio Futevôlei</title>')
$index = $index.Replace('<b style="font-size:34px">RIO FUTEVÔLEI</b>', '<b style="font-size:34px">CHAPA RIO FUTEVÔLEI</b>')
$chave = @"
  <!-- pacote do Modo Evento: aqui só existe o Modo Evento (src/aparelho.js) -->
  <script>window.SO_EVENTO = true;</script>
  <script type="importmap">
"@
$i = $index.IndexOf('  <script type="importmap">')
if ($i -lt 0) { Write-Host 'ERRO: não achei o importmap no index.html' -ForegroundColor Red; exit 1 }
$index = $index.Substring(0, $i) + $chave.Replace("`r`n", "`n") + $index.Substring($i + '  <script type="importmap">'.Length)
$textos['index.html'] = $index

# 4. ZIP com separador "/"
New-Item -ItemType Directory -Force $dist | Out-Null
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::Open($zipPath, 'Create')
try {
  foreach ($f in $files) {
    $r = & $rel $f
    if ($textos.ContainsKey($r)) {
      $e = $zip.CreateEntry($r, 'Optimal')
      $w = New-Object IO.StreamWriter($e.Open(), (New-Object Text.UTF8Encoding($false)))
      try { $w.Write($textos[$r]) } finally { $w.Dispose() }
    } else {
      [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $r, 'Optimal') | Out-Null
    }
  }
} finally { $zip.Dispose() }

$size = (Get-Item $zipPath).Length
$total = ($files | Measure-Object Length -Sum).Sum
Write-Host ("OK: {0} arquivos, {1:N1} MB descompactado, ZIP com {2:N1} MB" -f $files.Count, ($total / 1MB), ($size / 1MB))
Write-Host "Pacote: $zipPath"
