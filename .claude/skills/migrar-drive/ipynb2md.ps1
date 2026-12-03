# Convierte un .ipynb en Markdown para la web: celdas markdown tal cual (títulos bajados un nivel),
# código en bloques ```python, salidas de texto en bloques ```text (```out el valor de la última expresión),
# PNG a archivos aparte. La línea <!-- notebook --> hace que la web lo pinte como un notebook de Jupyter.
# Salidas HTML (animaciones, tablas interactivas) se sustituyen por una nota con enlace a Colab.
param($Notebook, $Salida, $CarpetaImg, $RutaWeb, $Titulo, $Colab)
$nb = [IO.File]::ReadAllText($Notebook, [Text.Encoding]::UTF8) | ConvertFrom-Json
$txt = { param($s) if ($s -is [array]) { $s -join '' } else { "$s" } }
$valla = { param($s) if ($s -match '```') { '````' } else { '```' } }
New-Item -ItemType Directory -Force $CarpetaImg | Out-Null
$md = [Collections.Generic.List[string]]::new()
$md.Add("<!-- notebook -->`n# $Titulo`n`n*Notebook convertido a página · [Abrir en Colab]($Colab)*")
$n = 0
foreach ($c in $nb.cells) {
  $n++
  $src = (& $txt $c.source).TrimEnd()
  if ($c.cell_type -eq 'markdown') {
    # Imágenes del texto incrustadas (base64) o con ruta relativa al notebook: no se copian (suelen ser de terceros
    # y las relativas no existen en la web).
    $src = $src -replace '!\[[^\]]*\]\((?!https?:)[^)]+\)', "*(Imagen del notebook original: [verla en Colab]($Colab).)*"
    $md.Add(($src -replace '(?m)^(#{1,5}) ', '#$1 ')); continue
  }
  if ($c.cell_type -ne 'code' -or -not $src) { continue }
  $v = & $valla $src; $md.Add("$v" + "python`n$src`n$v")
  $k = 0; $buf = @()   # salidas de texto seguidas de la misma celda: un solo bloque
  $volcar = { if ($buf) { $t = $buf -join "`n"; $l = $t -split "`n"   # logs larguísimos: principio y final
      if ($l.Count -gt 60) { $t = ($l[0..19] + "… ($($l.Count - 40) líneas omitidas) …" + $l[-20..-1]) -join "`n" }
      $v = & $valla $t; $md.Add("$v" + "text`n$t`n$v") } }
  foreach ($o in @($c.outputs | Where-Object { $_ })) {
    $d = $o.data
    $plano = if ($d) { & $txt $d.'text/plain' } else { & $txt $o.text }
    if ($d -and $d.'image/png') {
      & $volcar; $buf = @()
      $k++; $nombre = "celda$n-$k.png"
      [IO.File]::WriteAllBytes((Join-Path $CarpetaImg $nombre), [Convert]::FromBase64String((& $txt $d.'image/png') -replace '\s'))
      $md.Add("![Salida de la celda $n]($RutaWeb/$nombre)")
    } elseif ($plano -match '^Output hidden' -or ($d.'text/html' -and $plano -match '^\s*(<.*>)?\s*$')) {
      # HTML sin texto equivalente (animaciones, widgets); las tablas de pandas y los resúmenes de Keras sí lo traen
      & $volcar; $buf = @()
      $md.Add("*Salida interactiva (animación o tabla): [verla en Colab]($Colab).*")
    } elseif ($o.name -ne 'stderr') {
      $t = if ($o.output_type -eq 'error') { "$($o.ename): $($o.evalue)" } else { $plano }
      $t = ($t -replace '\x1b\[[0-9;?]*[A-Za-z]').TrimEnd()
      # El valor de la última expresión (execute_result) va en un bloque ```out: la web le pone «Out[n]:»
      if ($t -and $o.output_type -eq 'execute_result') { & $volcar; $buf = @(); $v = & $valla $t; $md.Add("$v" + "out`n$t`n$v") }
      elseif ($t) { $buf += $t }
    }
  }
  & $volcar
}
[IO.File]::WriteAllText($Salida, ($md -join "`n`n") + "`n", [Text.UTF8Encoding]::new($false))
