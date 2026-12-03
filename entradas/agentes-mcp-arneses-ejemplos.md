<!-- notebook -->
# Notebook: 01_ejemplos

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1CyRNEFZqXYp7M8V0H1C96_WibOJ00A_N)*

## 1 · Enviar un mensaje a la API

Usa un kernel de Python 3.11 o superior. Instala las dependencias con `%pip install openai openai-agents` en Jupyter y ejecuta las celdas en orden. Necesitas una clave de la API con acceso al modelo. Si ya has definido `OPENAI_API_KEY`, se usará automáticamente.

Envía una petición con `responses.create()` y muestra el texto recibido. Cambia la bienvenida por otra pregunta y vuelve a ejecutar la celda.

```python
import os
from getpass import getpass
from openai import OpenAI

if not os.getenv("OPENAI_API_KEY"):
    os.environ["OPENAI_API_KEY"] = getpass("Clave de la API de OpenAI: ")

cliente = OpenAI()
modelo = "gpt-4.1-mini"
mensaje = "Dame la bienvenida al taller de Python."
respuesta = cliente.responses.create(model=modelo, input=mensaje)
print(respuesta.output_text)
```

```text
¡Bienvenido al taller de Python! Estoy aquí para ayudarte en todo lo que necesites para que aproveches al máximo esta experiencia de aprendizaje. ¿Listo para comenzar?
```

```python
type(respuesta)
```

```text
openai.types.responses.response.Response
```

### 2 · Crear un arnés que comprueba la respuesta

Pide al modelo un título para el taller de Python de hasta 40 caracteres. El arnés mide el título con `len()`: acepta entre 1 y 40 caracteres después de quitar los espacios de los extremos. En cualquier otro caso devuelve «Taller de Python».

Ejecuta la celda y compara la propuesta del modelo con el título que devuelve el arnés. Las pruebas con 40 y 41 caracteres muestran qué pasa justo en el límite, incluso si el modelo acierta a la primera.

```python
from openai import OpenAI

cliente = OpenAI()
modelo = "gpt-6-luna"
instrucciones = "Eres docente de Python. Responde en español y en una sola frase."
limite = 40
titulo_de_reserva = "Taller de Python"


def validar_titulo(propuesta):
    titulo = propuesta.strip()
    if 1 <= len(titulo) <= limite:
        return titulo
    return titulo_de_reserva


for longitud in (40, 41):
    prueba = "A" * longitud
    print(f"Prueba con {longitud} caracteres → {validar_titulo(prueba)}")

respuesta = cliente.responses.create(
    model=modelo,
    instructions=instrucciones,
    input=(
        f"Propón un título para un taller de Python de hasta {limite} caracteres, "
        "contando espacios. Devuelve solo el título, sin comillas."
    ),
    reasoning={"effort": "none"},
    max_output_tokens=64,
)

print("Propuesta del modelo:", repr(respuesta.output_text))
print("Título del arnés:", validar_titulo(respuesta.output_text))
```

```text
Prueba con 40 caracteres → AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
Prueba con 41 caracteres → Taller de Python
Propuesta del modelo: 'Python desde cero: aprende programando'
Título del arnés: Python desde cero: aprende programando
```

### 3 · Usar un arnés de librería

Con OpenAI Agents SDK, `Agent` reúne el modelo y las instrucciones, y `Runner` gestiona la ejecución. Reutiliza el mensaje del primer ejemplo para comparar el código. En Jupyter puedes usar `await` directamente.

```python
%pip uninstall -y agents
%pip install openai-agents
%pip install --force-reinstall --no-deps openai-agents
```

```text
Found existing installation: agents 1.4.0
Uninstalling agents-1.4.0:
  Successfully uninstalled agents-1.4.0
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
… (37 líneas omitidas) …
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
Collecting openai-agents
  Using cached openai_agents-0.25.0-py3-none-any.whl.metadata (13 kB)
Using cached openai_agents-0.25.0-py3-none-any.whl (1.2 MB)
Installing collected packages: openai-agents
  Attempting uninstall: openai-agents
    Found existing installation: openai-agents 0.25.0
    Uninstalling openai-agents-0.25.0:
      Successfully uninstalled openai-agents-0.25.0
Successfully installed openai-agents-0.25.0
```

```python
from agents import Agent, Runner

docente = Agent(name="Docente", model=modelo, instructions=instrucciones)
resultado = await Runner.run(docente, mensaje)
print(resultado.final_output)
```

```text
¡Bienvenido al taller de Python, donde aprenderemos a programar de manera práctica y divertida!
```

Añadirle memorial al modelo

```python
from agents import Runner, SQLiteSession
# Para mantener la memoria entre ejecuciones
#sesion = SQLiteSession("tutoria_fracciones", "tutorias.db")


sesion = SQLiteSession("tutoria_fracciones")

primero = await Runner.run(
    docente,
    "Ponme un ejercicio de fracciones sin resolverlo.",
    session=sesion,
)
print(primero.final_output)

segundo = await Runner.run(
    docente,
    "Dame una pista para el primer paso.",
    session=sesion,
)
print(segundo.final_output)
```

```text
Calcula y simplifica: \(\frac{3}{4}+\frac{2}{5}\times\frac{1}{3}\).
Empieza multiplicando \(\frac{2}{5}\times\frac{1}{3}\): multiplica los numeradores entre sí y los denominadores entre sí.
```

### 4 · Consultar las plazas con una herramienta

El agente puede llamar a una función de Python para conocer las plazas disponibles. Pregúntale por un grupo de cuatro y observa el mensaje que imprime la función. Después cambia las plazas de 3 a 5 y vuelve a ejecutar la celda. ¿Cómo cambia la respuesta?

```python
from agents import function_tool

plazas_libres = 3

@function_tool
def consultar_plazas() -> int:
    """Devuelve el número de plazas libres en el taller de Python."""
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

```text
Consultando plazas del taller de Python…
No, solo quedan 3 plazas libres.
```

```python
%pip install google-api-python-client google-auth-httplib2 google-auth-oauthlib
```

```text
Requirement already satisfied: google-api-python-client in /usr/local/lib/python3.13/dist-packages (2.201.0)
Requirement already satisfied: google-auth-httplib2 in /usr/local/lib/python3.13/dist-packages (0.4.4)
Requirement already satisfied: google-auth-oauthlib in /usr/local/lib/python3.13/dist-packages (1.5.0)
Requirement already satisfied: httplib2<1.0.0,>=0.19.0 in /usr/local/lib/python3.13/dist-packages (from google-api-python-client) (0.32.1)
Requirement already satisfied: google-auth!=2.24.0,!=2.25.0,<3.0.0,>=1.32.0 in /usr/local/lib/python3.13/dist-packages (from google-api-python-client) (2.49.0)
Requirement already satisfied: google-api-core!=2.0.*,!=2.1.*,!=2.2.*,!=2.3.0,<3.0.0,>=1.31.5 in /usr/local/lib/python3.13/dist-packages (from google-api-python-client) (2.30.3)
Requirement already satisfied: uritemplate<5,>=3.0.1 in /usr/local/lib/python3.13/dist-packages (from google-api-python-client) (4.2.0)
Requirement already satisfied: googleapis-common-protos<2.0.0,>=1.63.2 in /usr/local/lib/python3.13/dist-packages (from google-api-core!=2.0.*,!=2.1.*,!=2.2.*,!=2.3.0,<3.0.0,>=1.31.5->google-api-python-client) (1.76.0)
Requirement already satisfied: protobuf<8.0.0,>=4.25.8 in /usr/local/lib/python3.13/dist-packages (from google-api-core!=2.0.*,!=2.1.*,!=2.2.*,!=2.3.0,<3.0.0,>=1.31.5->google-api-python-client) (6.33.6)
Requirement already satisfied: proto-plus<2.0.0,>=1.22.3 in /usr/local/lib/python3.13/dist-packages (from google-api-core!=2.0.*,!=2.1.*,!=2.2.*,!=2.3.0,<3.0.0,>=1.31.5->google-api-python-client) (1.29.0)
Requirement already satisfied: requests<3.0.0,>=2.20.0 in /usr/local/lib/python3.13/dist-packages (from google-api-core!=2.0.*,!=2.1.*,!=2.2.*,!=2.3.0,<3.0.0,>=1.31.5->google-api-python-client) (2.32.4)
Requirement already satisfied: pyasn1-modules>=0.2.1 in /usr/local/lib/python3.13/dist-packages (from google-auth!=2.24.0,!=2.25.0,<3.0.0,>=1.32.0->google-api-python-client) (0.4.2)
Requirement already satisfied: cryptography>=38.0.3 in /usr/local/lib/python3.13/dist-packages (from google-auth!=2.24.0,!=2.25.0,<3.0.0,>=1.32.0->google-api-python-client) (50.0.2)
Requirement already satisfied: rsa<5,>=3.1.4 in /usr/local/lib/python3.13/dist-packages (from google-auth!=2.24.0,!=2.25.0,<3.0.0,>=1.32.0->google-api-python-client) (4.9.1)
Requirement already satisfied: pyparsing<4,>=3.1 in /usr/local/lib/python3.13/dist-packages (from httplib2<1.0.0,>=0.19.0->google-api-python-client) (3.3.3)
Requirement already satisfied: charset_normalizer<4,>=2 in /usr/local/lib/python3.13/dist-packages (from requests<3.0.0,>=2.20.0->google-api-core!=2.0.*,!=2.1.*,!=2.2.*,!=2.3.0,<3.0.0,>=1.31.5->google-api-python-client) (3.4.9)
Requirement already satisfied: idna<4,>=2.5 in /usr/local/lib/python3.13/dist-packages (from requests<3.0.0,>=2.20.0->google-api-core!=2.0.*,!=2.1.*,!=2.2.*,!=2.3.0,<3.0.0,>=1.31.5->google-api-python-client) (3.20)
Requirement already satisfied: urllib3<3,>=1.21.1 in /usr/local/lib/python3.13/dist-packages (from requests<3.0.0,>=2.20.0->google-api-core!=2.0.*,!=2.1.*,!=2.2.*,!=2.3.0,<3.0.0,>=1.31.5->google-api-python-client) (2.8.0)
Requirement already satisfied: certifi>=2017.4.17 in /usr/local/lib/python3.13/dist-packages (from requests<3.0.0,>=2.20.0->google-api-core!=2.0.*,!=2.1.*,!=2.2.*,!=2.3.0,<3.0.0,>=1.31.5->google-api-python-client) (2026.10.23)
Requirement already satisfied: pyasn1>=0.1.3 in /usr/local/lib/python3.13/dist-packages (from rsa<5,>=3.1.4->google-auth!=2.24.0,!=2.25.0,<3.0.0,>=1.32.0->google-api-python-client) (0.6.5)
Requirement already satisfied: requests-oauthlib>=0.7.0 in /usr/local/lib/python3.13/dist-packages (from google-auth-oauthlib) (2.0.0)
Requirement already satisfied: cffi>=2.0.0 in /usr/local/lib/python3.13/dist-packages (from cryptography>=38.0.3->google-auth!=2.24.0,!=2.25.0,<3.0.0,>=1.32.0->google-api-python-client) (2.1.1)
Requirement already satisfied: pycparser in /usr/local/lib/python3.13/dist-packages (from cffi>=2.0.0->cryptography>=38.0.3->google-auth!=2.24.0,!=2.25.0,<3.0.0,>=1.32.0->google-api-python-client) (3.12)
Requirement already satisfied: oauthlib>=3.0.0 in /usr/local/lib/python3.13/dist-packages (from requests-oauthlib>=0.7.0->google-auth-oauthlib) (3.3.1)
```

```python
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

permisos = [
    "https://www.googleapis.com/auth/gmail.readonly",
    "https://www.googleapis.com/auth/calendar.readonly",
]

flujo = InstalledAppFlow.from_client_secrets_file("credentials.json", permisos)
creds = flujo.run_local_server(port=0)

gmail = build("gmail", "v1", credentials=creds)
calendario = build("calendar", "v3", credentials=creds)

# Comprueba qué cuenta de Gmail has conectado.
perfil = gmail.users().getProfile(userId="me").execute()
print("Cuenta conectada:", perfil["emailAddress"])
```

```text
FileNotFoundError: [Errno 2] No such file or directory: 'credentials.json'
```

```python
from googleapiclient.discovery import build

gmail = build("gmail", "v1", credentials=creds)
calendario = build("calendar", "v3", credentials=creds)

resultado = gmail.users().messages().list(
    userId="me",
    q="in:inbox is:unread",
    maxResults=5,
).execute()
```

```text
NameError: name 'creds' is not defined
```
