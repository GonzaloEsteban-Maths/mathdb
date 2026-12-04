---
description: Levanta la web en local y abre el inicio en el navegador
---
Levanta la web en local en http://localhost:8000/:

1. Si el puerto 8000 ya responde (`Invoke-WebRequest http://localhost:8000/ -UseBasicParsing`), no arranques otro servidor.
2. Si no, arranca en segundo plano (`run_in_background`), desde la raíz del proyecto, `python -m http.server 8000`.
3. Abre el inicio en el navegador del usuario: `Start-Process http://localhost:8000/`.

Responde solo con la URL y cómo pararlo.
