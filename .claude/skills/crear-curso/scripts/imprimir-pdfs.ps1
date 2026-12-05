# Imprime a PDF las hojas de teoría y de ejercicios de un curso: entradas/<id>/teoria.pdf y ejercicios.pdf.
# Necesita el servidor local en marcha (http://localhost:8000, /levantar) y Chrome instalado.
# Uso:  .\imprimir-pdfs.ps1 -Ids python-01-primeros-pasos, python-02-estructuras-datos [-Solo teoria|ejercicios]
param([Parameter(Mandatory)][string[]]$Ids, [ValidateSet('teoria', 'ejercicios', 'ambas')]$Solo = 'ambas',
      $Raiz = (Resolve-Path "$PSScriptRoot\..\..\..\..").Path, $Url = 'http://localhost:8000')
$chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
$perfil = Join-Path $env:TEMP 'chrome-imprimir-perfil'   # perfil aparte: no choca con el Chrome del usuario
$tmp = Join-Path $Raiz 'imprimir-tmp.html'

# Página temporal: sin menú ni índice, sin View Transition (si no, sale en blanco), sin cortes de página
# tras títulos o etiquetas en negrita, y con los enlaces relativos apuntando a la web publicada.
$estilo = '<style>body{display:block}#menu,#toc{display:none!important}#main{max-width:none;padding:0}@page{margin:16mm 14mm}pre{white-space:pre-wrap;word-break:break-word}pre,table,img,blockquote{break-inside:avoid}h2,h3,p:has(+pre),p:has(+table){break-after:avoid}</style>'
$script = "<script>document.startViewTransition = null; setTimeout(() => document.querySelectorAll('#main a').forEach(a => { const h = a.getAttribute('href'); if (h && !/^(https?:|mailto:)/.test(h)) a.href = 'https://gonzaloesteban-maths.github.io/mathdb/' + h }), 3000)</script>"
$html = [IO.File]::ReadAllText((Join-Path $Raiz 'index.html'))
[IO.File]::WriteAllText($tmp, $html.Replace('<script src="app.js">', "$estilo`n$script`n<script src=`"app.js`">"))

$tipos = if ($Solo -eq 'ambas') { 'teoria', 'ejercicios' } else { @($Solo) }
try {
  foreach ($id in $Ids) {
    New-Item -ItemType Directory -Force (Join-Path $Raiz "entradas\$id") | Out-Null
    foreach ($t in $tipos) {
      $pdf = Join-Path $Raiz "entradas\$id\$t.pdf"
      Start-Process -Wait $chrome "--headless=new --disable-gpu --user-data-dir=`"$perfil`" --no-pdf-header-footer --virtual-time-budget=10000 --print-to-pdf=`"$pdf`" $Url/imprimir-tmp.html#$id-$t"
      '{0,-55} {1,8:N0} KB' -f "entradas\$id\$t.pdf", ((Get-Item $pdf).Length / 1KB)
    }
  }
} finally { Remove-Item $tmp -ErrorAction SilentlyContinue }   # la página temporal nunca debe quedar en el repo
