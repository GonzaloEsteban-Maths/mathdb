# Servidor estático mínimo (no hay Python en este equipo).
param($Raiz, $Puerto = 8000)
$tipos = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript'; '.css'='text/css'; '.md'='text/markdown; charset=utf-8'; '.png'='image/png'; '.gif'='image/gif'; '.jpg'='image/jpeg'; '.svg'='image/svg+xml' }
$l = [Net.HttpListener]::new(); $l.Prefixes.Add("http://localhost:$Puerto/"); $l.Start()
while ($l.IsListening) {
  $c = $l.GetContext()
  $p = Join-Path $Raiz ([Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/')))
  if (Test-Path $p -PathType Container) { $p = Join-Path $p 'index.html' }
  if (Test-Path $p -PathType Leaf) {
    $b = [IO.File]::ReadAllBytes($p); $c.Response.ContentType = $tipos[[IO.Path]::GetExtension($p)]
    $c.Response.OutputStream.Write($b, 0, $b.Length)
  } else { $c.Response.StatusCode = 404 }
  $c.Response.Close()
}
