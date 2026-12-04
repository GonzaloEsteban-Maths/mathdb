<!-- etiquetas: IA generativa, LLM, agentes, MCP, SQL -->

# Agentes, MCP y arneses

*Noviembre 2026 · Docencia Laner · Módulo 4 · [Carpeta en Drive](https://drive.google.com/drive/folders/1m68kPTsNYOCL0LExIAzutkNxoqQiyYzJ)*

De una llamada suelta a la API de OpenAI a un agente con herramientas y memoria, con el **arnés** como idea central: el código que rodea al modelo y comprueba lo que devuelve. Un segundo ejemplo saca las herramientas a un servidor **MCP**. Cierra con un reto: un agente que consulta una base de datos SQLite y entrega un DataFrame de pandas.

## Materiales

| Material | Qué es |
|---|---|
| [01_ejemplos.ipynb](#agentes-mcp-arneses-ejemplos) | Notebook de clase: API, arnés propio, Agents SDK, memoria y herramientas |
| [Ejemplo_2.ipynb](#agentes-mcp-arneses-mcp) | Servidor MCP del taller: probarlo como cliente y dárselo a un agente |
| [02_ejercicios.ipynb](#agentes-mcp-arneses-ejercicios) | Ejercicios guiados y reto del agente SQL |

## Ideas clave

**Una llamada a la API.** `responses.create()` recibe el modelo, unas `instructions` que fijan el comportamiento y el `input` del usuario, y devuelve el texto en `output_text`.

**Arnés.** El modelo no garantiza nada, así que el código comprueba su respuesta y decide qué hacer si no cumple. En el ejemplo se pide un título de hasta 40 caracteres: el arnés lo mide con `len()` y, si no cumple, devuelve uno de reserva. Las pruebas con 40 y 41 caracteres muestran el límite aunque el modelo acierte.

```python
def validar_titulo(propuesta):
    titulo = propuesta.strip()
    return titulo if 1 <= len(titulo) <= 40 else "Taller de Python"
```

**Arnés de librería.** Con OpenAI Agents SDK, `Agent` reúne modelo e instrucciones y `Runner` gestiona la ejecución. Separa dónde se define el comportamiento y dónde se envía cada pregunta.

**Memoria.** Una `SQLiteSession` guarda la conversación entre llamadas: el agente propone un ejercicio de fracciones y, en la siguiente pregunta, sabe a cuál se refiere la pista.

**Herramientas.** Con `@function_tool`, una función de Python pasa a ser algo que el agente puede llamar. Su *docstring* le explica para qué sirve. El agente de recepción consulta las plazas libres antes de responder si cabe un grupo.

**MCP.** El *Model Context Protocol* separa las herramientas del agente: un **servidor** las publica y cualquier cliente (un agente, Claude Desktop, un IDE) las descubre con `list_tools()` y las llama con `call_tool()`. En el ejemplo 2, las plazas del taller pasan a un servidor con dos herramientas, `consultar_plazas` y `reservar`, que se prueba primero a mano, sin modelo, y luego se entrega al agente con `mcp_servers=[...]`.

```python
from mcp.server.mcpserver import MCPServer

servidor = MCPServer("Taller de Python")

@servidor.tool()
def consultar_plazas() -> int:
    """Devuelve el número de plazas libres en el taller de Python."""
    return plazas_libres
```

Las reglas que deben cumplirse siempre, como no reservar más plazas de las que hay, se comprueban en el servidor: es el mismo argumento del arnés.

## Reto: agente que consulta SQL

Un «Consultor SQL» sobre la base de datos de ejemplo Chinook (una tienda de música con 11 tablas):

- **Herramientas**: `crear_conexion` abre la base de datos y `lanzar_query` ejecuta una consulta y devuelve el resultado en CSV.
- **Contexto**: el *system prompt* incluye el diccionario de datos de las tablas y una consulta de ejemplo.
- **Arnés de salida**: la respuesta se convierte con `pd.read_csv`. Si el formato falla, se reintenta hasta 3 veces pidiendo solo el CSV.

A la pregunta «los 5 clientes que más han gastado», el agente devuelve un DataFrame ordenado, con un máximo de 49,62 $.

### Lo aprendido

- **El arnés convierte una respuesta probable en una respuesta fiable**: validar y reintentar es parte del diseño, no un parche.
- **Las herramientas y su descripción importan**: el agente decide cuándo llamarlas a partir de lo que dice el *docstring* y el *system prompt*.
- **Pendiente** en el reto: pedir confirmación humana antes de cada consulta.
