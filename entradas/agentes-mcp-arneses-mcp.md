<!-- notebook -->
# Notebook: Ejemplo_2

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1iASvRVMQiOnh3yzC35n0A5vDWM9p-ZjQ)*

## Ejemplo 2 · Un servidor MCP para el taller

En el ejemplo 1, la herramienta `consultar_plazas` era una función definida en el mismo notebook que el agente. **MCP** (*Model Context Protocol*) separa las dos cosas: un **servidor** publica herramientas y un **cliente** (un agente, Claude Desktop, un IDE…) las descubre y las llama con un protocolo común. El mismo servidor sirve para cualquier agente sin reescribir nada.

```
Agente ──(cliente MCP)──► servidor_taller.py
          list_tools()      consultar_plazas()
          call_tool()       reservar(nombre, personas)
```

Usa un kernel de Python 3.11 o superior y ejecuta las celdas en orden. Los apartados 1 y 2 no necesitan clave de la API; el 3 sí.

```python
%pip install "mcp>=2,<3" openai-agents
```

### 1 · Escribir el servidor

`MCPServer` crea el servidor y `@servidor.tool()` publica una función como herramienta. Igual que con `@function_tool`, el *docstring* y los tipos de los parámetros son lo que verá el modelo. La celda guarda el servidor en un archivo, porque el cliente lo arranca como un proceso aparte y habla con él por la entrada y salida estándar (*stdio*).

```python
%%writefile servidor_taller.py
from mcp.server.mcpserver import MCPServer

servidor = MCPServer("Taller de Python")
plazas_libres = 3


@servidor.tool()
def consultar_plazas() -> int:
    """Devuelve el número de plazas libres en el taller de Python."""
    return plazas_libres


@servidor.tool()
def reservar(nombre: str, personas: int) -> str:
    """Reserva plazas en el taller de Python a nombre de alguien."""
    global plazas_libres
    if personas > plazas_libres:
        return f"No hay sitio. Plazas libres: {plazas_libres}."
    plazas_libres -= personas
    return f"Reserva para {nombre} ({personas} personas). Plazas libres: {plazas_libres}."


if __name__ == "__main__":
    servidor.run()  # transporte stdio
```

```text
Writing servidor_taller.py
```

Solo si usas Jupyter en Windows: el servidor no puede escribir sus mensajes de registro en la salida del notebook y la conexión falla con `UnsupportedOperation: fileno`. Esta celda los manda a un archivo. En Colab no hace falta.

```python
import mcp.client.stdio

mcp.client.stdio.stdio_client.__wrapped__.__defaults__ = (open("servidor_taller.log", "w"),)
```

### 2 · Conectarse como cliente, sin modelo

Antes de dárselo a un agente, comprueba el servidor a mano. `Client` lo arranca, pide la lista de herramientas con su descripción y su esquema de parámetros, y llama a dos de ellas. Esto es exactamente lo que hará el agente por debajo.

```python
import sys
from mcp import Client, StdioServerParameters

parametros = StdioServerParameters(command=sys.executable, args=["servidor_taller.py"])

async with Client(parametros) as cliente_mcp:
    herramientas = await cliente_mcp.list_tools()
    for h in herramientas.tools:
        print(f"{h.name}: {h.description}")
        print("   parámetros:", list(h.input_schema.get("properties", {})))

    plazas = await cliente_mcp.call_tool("consultar_plazas", {})
    print("\nPlazas libres:", plazas.content[0].text)
    reserva = await cliente_mcp.call_tool("reservar", {"nombre": "Ana", "personas": 2})
    print(reserva.content[0].text)
    reserva = await cliente_mcp.call_tool("reservar", {"nombre": "Luis", "personas": 4})
    print(reserva.content[0].text)
```

```text
consultar_plazas: Devuelve el número de plazas libres en el taller de Python.
   parámetros: []
reservar: Reserva plazas en el taller de Python a nombre de alguien.
   parámetros: ['nombre', 'personas']

Plazas libres: 3
Reserva para Ana (2 personas). Plazas libres: 1.
No hay sitio. Plazas libres: 1.
```

### 3 · Dar el servidor a un agente

Con OpenAI Agents SDK basta con pasar el servidor en `mcp_servers`: el agente pide la lista de herramientas al empezar y decide cuándo llamarlas. No hay ningún `@function_tool` en el notebook. Cada `async with` arranca un servidor nuevo, así que las plazas vuelven a ser 3.

Pregunta por un grupo de tres y luego por uno de cinco. ¿Qué herramientas llama el agente en cada caso?

```python
import os
from getpass import getpass
from agents import Agent, Runner
from agents.mcp import MCPServerStdio

if not os.getenv("OPENAI_API_KEY"):
    os.environ["OPENAI_API_KEY"] = getpass("Clave de la API de OpenAI: ")

async with MCPServerStdio(
    name="Taller", params={"command": sys.executable, "args": ["servidor_taller.py"]}
) as taller:
    recepcion = Agent(
        name="Recepción",
        model="gpt-4.1-mini",
        instructions="Atiende las reservas del taller de Python en español. "
        "Consulta las plazas con las herramientas antes de responder.",
        mcp_servers=[taller],
    )
    resultado = await Runner.run(recepcion, "Somos Marta y dos amigos. ¿Hay sitio? Si lo hay, resérvanos.")
    print(resultado.final_output)

    llamadas = [p.raw_item.name for p in resultado.new_items if p.type == "tool_call_item"]
    print("Herramientas llamadas:", llamadas)
```

### Para practicar

- Añade al servidor una herramienta `cancelar(nombre)` y comprueba con el cliente del apartado 2 que aparece en la lista sin tocar el agente.
- Mueve la regla «como máximo 4 personas por reserva» al servidor. ¿Por qué es mejor comprobarla ahí que en las instrucciones del agente? Es el mismo argumento del arnés del ejemplo 1.
