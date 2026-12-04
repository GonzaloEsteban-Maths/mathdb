---
description: Cierra el servidor local de la web (puerto 8000)
---
Cierra el servidor que escucha en el puerto 8000:

1. Si lo arrancaste tú en esta sesión con `/levantar`, páralo con `TaskStop`.
2. Si no, o si el puerto sigue ocupado, termina el proceso que lo escucha: `Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`.
3. Comprueba que `http://localhost:8000/` ya no responde.

Responde solo con una línea: cerrado, o que no había ningún servidor.
