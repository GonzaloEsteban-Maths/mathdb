<!-- notebook -->
# Notebook: 02_ejercicios

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1wgKOjCnFsgDY2g4lNd6kZudVEohIlj08)*

## 1 · Tu primera pregunta

Usa un kernel de Python 3.11 o superior. Instala las dependencias con `%pip install openai openai-agents` en Jupyter y ejecuta las celdas en orden. Necesitas una clave de la API con acceso al modelo. Si ya has definido `OPENAI_API_KEY`, se usará automáticamente.

En la celda vacía, importa `OpenAI`, configura la clave mediante una variable de entorno o `getpass` y crea el cliente. Envía «¿Para qué sirve una lista en Python?» e imprime solo el texto de la respuesta.

```python
import os
from getpass import getpass
from openai import OpenAI

if not os.getenv("OPENAI_API_KEY"):
    os.environ["OPENAI_API_KEY"] = getpass("Clave de la API de OpenAI: ")

cliente = OpenAI()
modelo = "gpt-6-luna"
mensaje = "¿Para qué sirve una lista en Python?"
respuesta = cliente.responses.create(model=modelo, input=mensaje)
print(respuesta.output_text)
```

````text
Clave de la API de OpenAI: ··········
Una **lista** en Python sirve para guardar varios elementos en una sola variable, en un orden determinado. Puede contener distintos tipos de datos y se puede modificar después de crearla.

```python
frutas = ["manzana", "pera", "uva"]

print(frutas[0])  # manzana
frutas.append("plátano")  # añade un elemento
```

Los elementos se consultan por su posición, empezando desde el índice `0`.
````

### 2 · Una regla para dos mensajes

Escribe una función `preguntar(mensaje)` que pida al modelo responder en una frase y con un ejemplo cotidiano. Úsala para preguntar por una lista y por un diccionario. Comprueba si ambas respuestas siguen la regla.

```python
from openai import OpenAI

cliente = OpenAI()

def preguntar(mensaje):
  respuesta = cliente.responses.create(
      model="gpt-6-luna",
      instructions="Da un ejemplo cotidiano. Responde en español y en una sola frase.",
      input=mensaje,
      reasoning={"effort": "none"},
      max_output_tokens=64,
  )
  return respuesta.output_text

print(preguntar("Listas en Python"))
print(preguntar("Diccionarios en Python"))
```

```text
Una lista en Python puede guardar varios elementos, como `frutas = ["manzana", "pera", "plátano"]` para representar las frutas que tienes en casa.
Un diccionario en Python puede guardar la información de un contacto, por ejemplo: `contacto = {"nombre": "Ana", "teléfono": "555-1234"}`.
```

### 3 · La misma tarea con un agente

Define un `Agent` con las instrucciones del ejercicio anterior. Envíale una de las dos preguntas con `await Runner.run(...)` e imprime `final_output`. Localiza en tu código dónde se fija el comportamiento del agente y dónde se envía cada pregunta.

```python
%pip install openai-agents
```

```text
Collecting openai-agents
  Downloading openai_agents-0.25.0-py3-none-any.whl.metadata (13 kB)
Requirement already satisfied: certifi>=2026.10.19 in /usr/local/lib/python3.13/dist-packages (from openai-agents) (2026.10.23)
Collecting griffelib<3,>=2 (from openai-agents)
  Downloading griffelib-2.4.1-py3-none-any.whl.metadata (1.9 kB)
Requirement already satisfied: httpx2>=2.12.0 in /usr/local/lib/python3.13/dist-packages (from openai-agents) (2.16.0)
Collecting mcp!=2.0.*,!=2.1.*,<3,>=1.30.0 (from openai-agents)
  Downloading mcp-2.3.0-py3-none-any.whl.metadata (6.6 kB)
Collecting openai<4,>=3.0.0 (from openai-agents)
  Downloading openai-3.57.0-py3-none-any.whl.metadata (45 kB)
Requirement already satisfied: pydantic<3,>=2.12.2 in /usr/local/lib/python3.13/dist-packages (from openai-agents) (2.14.2)
Requirement already satisfied: pyjwt>=2.15.0 in /usr/local/lib/python3.13/dist-packages (from openai-agents) (2.15.1)
Requirement already satisfied: python-multipart>=0.0.31 in /usr/local/lib/python3.13/dist-packages (from openai-agents) (0.0.33)
Requirement already satisfied: requests<3,>=2.0 in /usr/local/lib/python3.13/dist-packages (from openai-agents) (2.32.4)
Requirement already satisfied: starlette>=1.3.1 in /usr/local/lib/python3.13/dist-packages (from openai-agents) (1.10.0)
Requirement already satisfied: typing-extensions<5,>=4.12.2 in /usr/local/lib/python3.13/dist-packages (from openai-agents) (4.16.0)
Collecting urllib3>=2.8.0 (from openai-agents)
  Downloading urllib3-2.8.0-py3-none-any.whl.metadata (7.4 kB)
Requirement already satisfied: websockets<18,>=15.0 in /usr/local/lib/python3.13/dist-packages (from openai-agents) (15.0.1)
Requirement already satisfied: anyio>=4.9 in /usr/local/lib/python3.13/dist-packages (from mcp!=2.0.*,!=2.1.*,<3,>=1.30.0->openai-agents) (4.16.0)
… (25 líneas omitidas) …
Downloading openai_agents-0.25.0-py3-none-any.whl (1.2 MB)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 1.2/1.2 MB 8.9 MB/s  0:00:00
Downloading griffelib-2.4.1-py3-none-any.whl (172 kB)
Downloading mcp-2.3.0-py3-none-any.whl (368 kB)
Downloading mcp_types-2.3.0-py3-none-any.whl (69 kB)
Downloading openai-3.57.0-py3-none-any.whl (2.5 MB)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 2.5/2.5 MB 17.8 MB/s  0:00:00
Downloading urllib3-2.8.0-py3-none-any.whl (135 kB)
Downloading sse_starlette-3.7.1-py3-none-any.whl (18 kB)
Installing collected packages: urllib3, griffelib, sse-starlette, openai, mcp-types, mcp, openai-agents
  Attempting uninstall: urllib3
    Found existing installation: urllib3 2.5.0
    Uninstalling urllib3-2.5.0:
      Successfully uninstalled urllib3-2.5.0
  Attempting uninstall: openai
    Found existing installation: openai 2.54.0
    Uninstalling openai-2.54.0:
      Successfully uninstalled openai-2.54.0
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 7/7 [openai-agents]
Successfully installed griffelib-2.4.1 mcp-2.3.0 mcp-types-2.3.0 openai-3.57.0 openai-agents-0.25.0 sse-starlette-3.7.1 urllib3-2.8.0
```

```python
from agents import Agent, Runner

docente = Agent(name="Cotidiano",
                model="gpt-6-luna",
                instructions="Da un ejemplo cotidiano. Responde en español y en una sola frase.")

resultado = await Runner.run(docente, "Listas en Python")
print(resultado.final_output)


resultado = await Runner.run(docente, "Diccionarios en Python")
print(resultado.final_output)
```

```text
Una lista en Python puede guardar tu lista de compras, por ejemplo: `compras = ["pan", "leche", "fruta"]`.
Un diccionario puede guardar los precios de una compra: `precios = {"pan": 2.50, "leche": 1.80}`.
```

### 4 · ¿Cabemos en el taller?

Crea un diccionario con 3 plazas para Python y 6 para Git. Escribe una herramienta `consultar_plazas(taller)` que lea ese diccionario y avise si el taller no figura en él. Regístrala en un agente y pídele que la consulte antes de contestar.

Prueba estas tres preguntas por separado y comprueba los resultados.

| Pregunta | Resultado esperado |
|---|---|
| ¿Cabemos cuatro en Python? | Falta una plaza. |
| ¿Cabemos cuatro en Git? | Sobran dos plazas. |
| ¿Hay plazas en Rust? | Rust no figura en el catálogo. |

```python
from agents import function_tool

plazas_libres = 3

@function_tool
def consultar_plazas(taller) -> int:
    """Devuelve el número de plazas libres en el taller de Python."""

    dicc =
    print("Consultando plazas del taller de Python…")
    return plazas_libres

recepcion = Agent(
    name="Recepción",
    model=modelo,
    instructions="Consulta las plazas con la herramienta antes de responder en español.",
    tools=[consultar_plazas],
)
resultado = await Runner.run(recepcion, "¿Cabemos cuatro en el taller de Python?")
print(resultado.final_output)
```

## 5.- Reto: Contruir un agente que consulte una bbdd de datos SQLite3.
- Crear una tool para lanzar la herramienta de consulta.
- Sistema de arnés para que pregunte a humano antes de cada ejecucion
- La salida debe ser un DF de pandas

```python
# Nos conecamos primero al almacenamiento
from google.colab import drive
drive.mount('/content/drive')
```

```text
Mounted at /content/drive
```

```python
import sqlite3

# Prueba de conexion
conexion = sqlite3.connect(r"/content/drive/MyDrive/01 · Docencia/Laner — Data Engineering 26 - 27/Modulo 15 - SQL/00 - Taller de SQL/chinook.db")
cursor = conexion.execute("SELECT * FROM invoices LIMIT 5")


for fila in cursor.fetchall():
  print(fila)
```

```text
(1, 2, '2009-01-01 00:00:00', 'Theodor-Heuss-Straße 34', 'Stuttgart', None, 'Germany', '70174', 1.98)
(2, 4, '2009-01-02 00:00:00', 'Ullevålsveien 14', 'Oslo', None, 'Norway', '0171', 3.96)
(3, 8, '2009-01-03 00:00:00', 'Grétrystraat 63', 'Brussels', None, 'Belgium', '1000', 5.94)
(4, 14, '2009-01-06 00:00:00', '8210 111 ST NW', 'Edmonton', 'AB', 'Canada', 'T6G 2C7', 8.91)
(5, 23, '2009-01-11 00:00:00', '69 Salem Street', 'Boston', 'MA', 'USA', '2113', 13.86)
```

```python
# LIBRERIA DE HERRAMIENTAS DEL MODELO
import pandas as pd
from agents import function_tool,SQLiteSession

# 1.- Crear la conexion
@function_tool
def crear_conexion()->str:
  global conexion
  print("Probando conexion")
  try:
   conexion = sqlite3.connect(r"/content/drive/MyDrive/01 · Docencia/Laner — Data Engineering 26 - 27/Modulo 15 - SQL/00 - Taller de SQL/chinook.db")
   return "Te has conectado"
  except:
    return "Fallo de conexión"


# 2.- Lanzar la query
@function_tool
def lanzar_query(query: str) -> str:
  """
  Es imprescindible que esta funcion se ejecute posterior a funcion 'crear_conexion'
  """
  df = pd.read_sql_query(query, conexion)
  return df.to_csv(index=False)
```

````python
# Creo el agente

system_prompt = """
# ROL: Eres un experto analista de datos, debes escribir consultas SQL.

# Contexto: Chinook · Diccionario de datos
Esta variante de Chinook representa una tienda de música con 11 tablas. Cada apartado indica qué representa una fila. La flecha (→) señala la columna de otra tabla, o de la misma tabla, con la que se enlaza un dato.
Catálogo musical
`artists`
Un artista o grupo.
Columna	Significado
`ArtistId`	Identificador del artista (clave primaria)
`Name`	Nombre artístico
`albums`
Un álbum de un artista.
Columna	Significado
`AlbumId`	Identificador del álbum (clave primaria)
`Title`	Título del álbum
`ArtistId`	Artista del álbum → `artists.ArtistId`
`tracks`
Una pista del catálogo.
Columna	Significado
`TrackId`	Identificador de la pista (clave primaria)
`Name`	Título de la pista
`AlbumId`	Álbum → `albums.AlbumId`
`MediaTypeId`	Formato → `media_types.MediaTypeId`
`GenreId`	Género → `genres.GenreId`
`Composer`	Compositor o compositores
`Milliseconds`	Duración en milisegundos
`Bytes`	Tamaño del archivo en bytes
`UnitPrice`	Precio unitario de catálogo
`genres`
Un género musical.
Columna	Significado
`GenreId`	Identificador del género (clave primaria)
`Name`	Nombre del género
`media_types`
Un tipo de archivo multimedia.
Columna	Significado
`MediaTypeId`	Identificador del formato (clave primaria)
`Name`	Nombre del formato
Listas de reproducción
`playlists`
Una lista de reproducción.
Columna	Significado
`PlaylistId`	Identificador de la lista (clave primaria)
`Name`	Nombre de la lista
`playlist_track`
La inclusión de una pista en una lista. La pareja `PlaylistId` y `TrackId` forma la clave primaria.
Columna	Significado
`PlaylistId`	Lista → `playlists.PlaylistId`
`TrackId`	Pista → `tracks.TrackId`
Clientes y personal
`customers`
Un cliente de la tienda.
Columna	Significado
`CustomerId`	Identificador del cliente (clave primaria)
`FirstName`	Nombre
`LastName`	Apellidos
`Company`	Empresa
`Address`	Dirección
`City`	Ciudad
`State`	Estado o provincia
`Country`	País
`PostalCode`	Código postal
`Phone`	Teléfono
`Fax`	Fax
`Email`	Correo electrónico
`SupportRepId`	Empleado que atiende al cliente → `employees.EmployeeId`
`employees`
Un empleado de la tienda.
Columna	Significado
`EmployeeId`	Identificador del empleado (clave primaria)
`LastName`	Apellidos
`FirstName`	Nombre
`Title`	Cargo
`ReportsTo`	Identificador de su responsable directo → `employees.EmployeeId`
`BirthDate`	Fecha de nacimiento
`HireDate`	Fecha de contratación
`Address`	Dirección
`City`	Ciudad
`State`	Estado o provincia
`Country`	País
`PostalCode`	Código postal
`Phone`	Teléfono
`Fax`	Fax
`Email`	Correo electrónico
Facturación
`invoices`
Una factura emitida a un cliente.
Columna	Significado
`InvoiceId`	Identificador de la factura (clave primaria)
`CustomerId`	Cliente facturado → `customers.CustomerId`
`InvoiceDate`	Fecha de emisión
`BillingAddress`	Dirección de facturación
`BillingCity`	Ciudad de facturación
`BillingState`	Estado o provincia de facturación
`BillingCountry`	País de facturación
`BillingPostalCode`	Código postal de facturación
`Total`	Importe total de la factura
`invoice_items`
Una línea de factura. Una factura puede incluir varias líneas.
Columna	Significado
`InvoiceLineId`	Identificador de la línea (clave primaria)
`InvoiceId`	Factura → `invoices.InvoiceId`
`TrackId`	Pista vendida → `tracks.TrackId`
`UnitPrice`	Precio por unidad aplicado en la venta
`Quantity`	Número de unidades vendidas
Ejemplo de consulta
Estas cinco líneas de factura muestran cómo recuperar el título de la pista vendida y calcular el importe de la línea.
```sql
SELECT i.InvoiceId, t.Name, i.Quantity, i.UnitPrice,
       i.Quantity * i.UnitPrice AS ImporteLinea
FROM invoice_items AS i
JOIN tracks AS t ON t.TrackId = i.TrackId
ORDER BY i.InvoiceLineId
LIMIT 5;
```
# Herramientas:
crear_conexion -> No tiene inputs ni outputs, pero inicializa la conexion con la bbdd.
lanzar_query -> Recibe de parametros de entrada una query. Devuelve un csv con la salida de la query.

# Obligaciones: Unicamente debes devolver un csv en formato valido para ser directamente convertible a Dataframe de pandas
"""
sesion = SQLiteSession("tutoria_fracciones")

consultor = Agent(name="Consultor SQL",
                model="gpt-6-luna",
                instructions=system_prompt,
                tools = [crear_conexion,lanzar_query]
                  )
````

```python
from io import StringIO
import pandas as pd

def validar_respuesta(texto):
    return pd.read_csv(StringIO(texto))

async def agente(prompt, max_intentos=3):
    mensaje = f"{prompt}\nDevuelve solo el CSV con cabecera, sin Markdown."

    for intento in range(1, max_intentos + 1):
        resultado = await Runner.run(consultor, mensaje, session=sesion)
        try:
            return validar_respuesta(resultado.final_output)
        except (pd.errors.ParserError, pd.errors.EmptyDataError):
            if intento == max_intentos:
                raise
            mensaje = "El formato no es válido. Devuelve solo el CSV con cabecera."
```

```python
df =await agente("Toda la información de los 5 clientes con mas dinero gastado ordenado de mayor a menor")
```

```text
Probando conexion
```

```python
df
```

```text
   CustomerId FirstName    LastName  Company              Address        City  \
0           6    Helena        Holý      NaN        Rilská 3174/6      Prague   
1          26   Richard  Cunningham      NaN  2211 W Berry Street  Fort Worth   
2          57      Luis       Rojas      NaN      Calle Lira, 198    Santiago   
3          45  Ladislav      Kovács      NaN    Erzsébet krt. 58.    Budapest   
4          46      Hugh    O'Reilly      NaN     3 Chatham Street      Dublin   

    State         Country PostalCode              Phone  Fax  \
0     NaN  Czech Republic      14300   +420 2 4177 0449  NaN   
1      TX             USA      76110  +1 (817) 924-7272  NaN   
2     NaN           Chile        NaN  +56 (0)2 635 4444  NaN   
3     NaN         Hungary     H-1073                NaN  NaN   
4  Dublin         Ireland        NaN    +353 01 6792424  NaN   

                      Email  SupportRepId  DineroGastado  
0           hholy@gmail.com             5          49.62  
1  ricunningham@hotmail.com             4          47.62  
2        luisrojas@yahoo.cl             5          46.62  
3  ladislav_kovacs@apple.hu             3          45.62  
4      hughoreilly@apple.ie             3          45.62
```
