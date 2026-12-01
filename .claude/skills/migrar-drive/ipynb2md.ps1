# Convierte un .ipynb en Markdown para la web: celdas markdown tal cual (títulos bajados un nivel),
# código en bloques ```python, salidas de texto en bloques ```text, PNG a archivos aparte.
# Salidas HTML (animaciones, tablas interactivas) se sustituyen por una nota con enlace a Colab.
param($Notebook, $Salida, $CarpetaImg, $RutaWeb, $Titulo, $Colab)
$nb = [IO.File]::ReadAllText($Notebook, [Text.Encoding]::UTF8) | ConvertFrom-Json
$txt = { param($s) if ($s -is [array]) { $s -join '' } else { "$s" } }
$valla = { param($s) if ($s -match '```') { '````' } else { '```' } }
New-Item -ItemType Directory -Force $CarpetaImg | Out-Null
$md = [Collections.Generic.List[string]]::new()
$md.Add("# $Titulo`n`n*Notebook convertido a página · [Abrir en Colab]($Colab)*")
$n = 0
foreach ($c in $nb.cells) {
  $n++
  $src = (& $txt $c.source).TrimEnd()
  if ($c.cell_type -eq 'markdown') {
    # Imágenes incrustadas en el texto (base64): suelen ser de terceros (cursos, webs), así que no se copian.
    $src = $src -replace '!\[[^\]]*\]\(data:image/[^)]+\)', "*(Imagen del notebook original: [verla en Colab]($Colab).)*"
    $md.Add(($src -replace '(?m)^(#{1,5}) ', '#$1 ')); continue
  }
  if ($c.cell_type -ne 'code' -or -not $src) { continue }
  $v = & $valla $src; $md.Add("$v" + "python`n$src`n$v")
  $k = 0
  foreach ($o in @($c.outputs | Where-Object { $_ })) {
    $d = $o.data
    if ($d -and $d.'image/png') {
      $k++; $nombre = "celda$n-$k.png"
      [IO.File]::WriteAllBytes((Join-Path $CarpetaImg $nombre), [Convert]::FromBase64String((& $txt $d.'image/png') -replace '\s'))
      $md.Add("![Salida de la celda $n]($RutaWeb/$nombre)")
    } elseif (($d -and $d.'text/html') -or ((& $txt $o.text) + (& $txt $d.'text/plain')) -match '^Output hidden') {
      $md.Add("*Salida interactiva (animación o tabla): [verla en Colab]($Colab).*")
    } elseif ($o.name -ne 'stderr') {
      $t = if ($d) { & $txt $d.'text/plain' } else { & $txt $o.text }
      if ($o.output_type -eq 'error') { $t = "$($o.ename): $($o.evalue)" }
      $t = ($t -replace '\x1b\[[0-9;?]*[A-Za-z]').TrimEnd()
      $l = $t -split "`n"   # salidas larguísimas (logs de entrenamiento): principio y final
      if ($l.Count -gt 60) { $t = ($l[0..19] + "… ($($l.Count - 40) líneas omitidas) …" + $l[-20..-1]) -join "`n" }
      if ($t) { $v = & $valla $t; $md.Add("$v" + "text`n$t`n$v") }
    }
  }
}
[IO.File]::WriteAllText($Salida, ($md -join "`n`n") + "`n", [Text.UTF8Encoding]::new($false))
