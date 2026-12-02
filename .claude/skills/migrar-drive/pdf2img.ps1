# Renderiza una página de un PDF a imagen con el motor PDF de Windows (sin Python ni programas extra).
# -Recorte 'x,y,ancho,alto' en fracciones de la página (0-1) para quedarse con un diagrama.
# La extensión de -Salida decide el formato: .png para diagramas con texto, .jpg para fotos.
param($Pdf, [int]$Pagina = 1, $Salida, [int]$Ancho = 1600, $Recorte)
Add-Type -AssemblyName System.Runtime.WindowsRuntime, System.Drawing
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]
$ext = [WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 }
$esperar = { param($op, $tipo)   # convierte la operación asíncrona de WinRT en una Task de .NET y espera
  $m = if ($tipo) { ($ext | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' }).MakeGenericMethod($tipo) }
       else { $ext | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' } }
  $t = $m.Invoke($null, @($op)); $t.Wait(); if ($tipo) { $t.Result } }
$f = & $esperar ([Windows.Storage.StorageFile]::GetFileFromPathAsync((Resolve-Path $Pdf).Path)) ([Windows.Storage.StorageFile])
$doc = & $esperar ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($f)) ([Windows.Data.Pdf.PdfDocument])
$opc = New-Object Windows.Data.Pdf.PdfPageRenderOptions; $opc.DestinationWidth = $Ancho
$s = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
& $esperar ($doc.GetPage($Pagina - 1).RenderToStreamAsync($s, $opc))
$img = [Drawing.Image]::FromStream([IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($s.GetInputStreamAt(0)))
if ($Recorte) {
  $r = $Recorte -split ',' | ForEach-Object { [double]$_ }
  $rect = New-Object Drawing.Rectangle ([int]($r[0] * $img.Width)), ([int]($r[1] * $img.Height)), ([int]($r[2] * $img.Width)), ([int]($r[3] * $img.Height))
  $img = ([Drawing.Bitmap]$img).Clone($rect, $img.PixelFormat)
}
$fmt = if ($Salida -match '\.jpe?g$') { [Drawing.Imaging.ImageFormat]::Jpeg } else { [Drawing.Imaging.ImageFormat]::Png }
$img.Save([IO.Path]::GetFullPath($Salida), $fmt)
"$Salida  $($img.Width)x$($img.Height)  $((Get-Item $Salida).Length) B  (el PDF tiene $($doc.PageCount) págs.)"
