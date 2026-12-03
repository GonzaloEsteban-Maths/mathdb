<!-- notebook -->
# Notebook: Reinforced Learning (PyTorch)

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF)*

## Aprendizaje reforzado (Reinforced Learning)

Conecta4 es un juego en el que dos jugadores alternan turnos dejando caer discos de colores en una cuadrícula vertical. Cada jugador usa un color diferente (generalmente rojo o blanco), y el objetivo del juego es ser el primer jugador en obtener cuatro discos alineados.

En este Notebook, construiremos nuestros propios agentes inteligentes para jugar el juego.

En la primera parte, aprenderemos cómo configurar el entorno del juego y crear su primer agente (jugador).

Las dos partes siguientes se centran en los métodos tradicionales para crear IA de juegos. ¡Estos agentes serán lo suficientemente inteligentes como para derrotar a muchos jugadores novatos!

En la parte final, experimentaremos con algoritmos del campo del aprendizaje por refuerzo.

Los agentes que construyamos idearán estrategias de juego muy parecidas a las que hacen los humanos: gradualmente y con experiencia.

```python
!pip install kaggle-environments
```

```text
Collecting kaggle-environments
  Downloading kaggle_environments-1.13.0-py2.py3-none-any.whl (1.3 MB)
     ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 0.0/1.3 MB ? eta -:--:--     ━━━━━━━━━━━━━╺━━━━━━━━━━━━━━━━━━━━━━━━━━ 0.4/1.3 MB 13.0 MB/s eta 0:00:01     ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 1.3/1.3 MB 19.8 MB/s eta 0:00:00
Requirement already satisfied: Flask>=1.1.2 in /usr/local/lib/python3.10/dist-packages (from kaggle-environments) (2.2.5)
INFO: pip is looking at multiple versions of kaggle-environments to determine which version is compatible with other requirements. This could take a while.
  Downloading kaggle_environments-1.12.0-py2.py3-none-any.whl (1.3 MB)
     ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 1.3/1.3 MB 54.4 MB/s eta 0:00:00
Requirement already satisfied: jsonschema>=3.0.1 in /usr/local/lib/python3.10/dist-packages (from kaggle-environments) (4.3.3)
Requirement already satisfied: numpy>=1.19.5 in /usr/local/lib/python3.10/dist-packages (from kaggle-environments) (1.25.1)
Requirement already satisfied: requests>=2.25.1 in /usr/local/lib/python3.10/dist-packages (from kaggle-environments) (2.27.1)
Requirement already satisfied: Werkzeug>=2.2.2 in /usr/local/lib/python3.10/dist-packages (from Flask>=1.1.2->kaggle-environments) (2.3.6)
Requirement already satisfied: Jinja2>=3.0 in /usr/local/lib/python3.10/dist-packages (from Flask>=1.1.2->kaggle-environments) (3.1.2)
Requirement already satisfied: itsdangerous>=2.0 in /usr/local/lib/python3.10/dist-packages (from Flask>=1.1.2->kaggle-environments) (2.1.2)
Requirement already satisfied: click>=8.0 in /usr/local/lib/python3.10/dist-packages (from Flask>=1.1.2->kaggle-environments) (8.1.3)
Requirement already satisfied: attrs>=17.4.0 in /usr/local/lib/python3.10/dist-packages (from jsonschema>=3.0.1->kaggle-environments) (23.1.0)
Requirement already satisfied: pyrsistent!=0.17.0,!=0.17.1,!=0.17.2,>=0.14.0 in /usr/local/lib/python3.10/dist-packages (from jsonschema>=3.0.1->kaggle-environments) (0.19.3)
Requirement already satisfied: urllib3<1.27,>=1.21.1 in /usr/local/lib/python3.10/dist-packages (from requests>=2.25.1->kaggle-environments) (1.26.16)
Requirement already satisfied: certifi>=2017.4.17 in /usr/local/lib/python3.10/dist-packages (from requests>=2.25.1->kaggle-environments) (2023.5.7)
Requirement already satisfied: charset-normalizer~=2.0.0 in /usr/local/lib/python3.10/dist-packages (from requests>=2.25.1->kaggle-environments) (2.0.12)
Requirement already satisfied: idna<4,>=2.5 in /usr/local/lib/python3.10/dist-packages (from requests>=2.25.1->kaggle-environments) (3.4)
Requirement already satisfied: MarkupSafe>=2.0 in /usr/local/lib/python3.10/dist-packages (from Jinja2>=3.0->Flask>=1.1.2->kaggle-environments) (2.1.3)
Installing collected packages: kaggle-environments
Successfully installed kaggle-environments-1.12.0
```

*(Imagen del notebook original: [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).)*

```python
from kaggle_environments import make, evaluate
```

```text
Loading environment lux_ai_s2 failed: No module named 'vec_noise'
```

### Primera parte. El juego.
El entorno del juego viene equipado con agentes que ya han sido implementados. Para ver una lista de estos agentes predeterminados, ejecute:

```python
# Creación del entorno de juego
# debug=True para ver errores si el juego se niega a arrancar
env = make("connectx", debug=True)
```

```python
# List of available default agents
print(list(env.agents))
```

```text
['random', 'negamax']
```

El agente `random` selecciona (uniformemente) al azar del conjunto de movimientos válidos. En Connect Four, un movimiento se considera válido si todavía hay espacio en la columna para colocar un disco (es decir, si el tablero tiene siete filas, la columna tiene menos de siete discos).

En la siguiente celda de código, este agente juega una ronda de juego contra una copia de sí mismo.

```python
# Dos jugadores de tipo "random" echando una partida
env.run(["random", "random"])

# Para ver el resultado del juego.
env.render(mode="ipython")
```

*Salida interactiva (animación o tabla): [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).*

```python
# Dos jugadores de tipo "random" echando una partida
env.run(["random", "negamax"])

# Para ver el resultado del juego.
env.render(mode="ipython")
```

*Salida interactiva (animación o tabla): [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).*

Puede usar el reproductor de arriba para ver el juego en detalle: cada movimiento se captura y se puede reproducir. ¡Prueba esto ahora!

Como pronto verá, esta información resultará increíblemente útil para pensar en formas de mejorar a nuestros agentes.

#### Agentes
Su agente debe implementarse como una función de Python que acepta dos argumentos: obs y config.

Devuelve un número entero con la columna seleccionada, donde la indexación comienza en cero. (el valor devuelto está en el rango de 0-6, inclusive.

Comenzaremos con algunos ejemplos, para proporcionar algo de contexto. En la celda de código a continuación:

* El primer agente se comporta de manera idéntica al agente `random` anterior.
* El segundo agente siempre selecciona la columna del medio, ¡sea válida o no! Tenga en cuenta que si algún agente selecciona un movimiento no válido, pierde el juego.
* El tercer agente selecciona la columna válida más a la izquierda.

```python
import random

# Selects random valid column
def agent_random(obs, config):
    valid_moves = [col for col in range(config.columns) if obs.board[col] == 0]
    return random.choice(valid_moves)

# Selects middle column
def agent_middle(obs, config):
    return config.columns//2

# Selects leftmost valid column
def agent_leftmost(obs, config):
    valid_moves = [col for col in range(config.columns) if obs.board[col] == 0]
    return valid_moves[0]
```

##### Parámetros de entrada
Entonces, ¿qué son obs y config?

obs contiene dos piezas de información:
* `obs.board`: situación actual del tablero de juego (una lista de Python con un elemento para cada ubicación de la cuadrícula)
* `obs.mark`: la pieza asignada al agente (ya sea 1 o 2)

`obs.board` es una lista de Python que muestra las ubicaciones de los discos, donde aparece primero la primera fila, seguida de la segunda fila, y así sucesivamente. Usamos 1 para rastrear los discos del jugador 1 y 2 para rastrear los discos del jugador 2. Por ejemplo, para este tablero de juego:

*(Imagen del notebook original: [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).)*

obs.board = [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 2, 1, 2, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 2, 1, 2, 0, 2, 0].

**config**
`config` contiene tres parámetros de información:

* `config.columns` - número de columnas en el tablero de juego (7 para Connect Four)
* `config.rows` - número de filas en el tablero de juego (6 para Connect Four)
* `config.inarow` - número de piezas que un jugador necesita obtener en una fila para ganar (4 para Connect Four)

Ver `obs` y `config` desde la variable `env`.

```python
print(dir(env))
```

```text
['_Environment__agent_runner', '_Environment__get_shared_state', '_Environment__get_state', '_Environment__process_specification', '_Environment__run_interpreter', '_Environment__set_state', '_Environment__state_schema', '_Environment__state_schema_value', '__class__', '__delattr__', '__dict__', '__dir__', '__doc__', '__eq__', '__format__', '__ge__', '__getattribute__', '__gt__', '__hash__', '__init__', '__init_subclass__', '__le__', '__lt__', '__module__', '__ne__', '__new__', '__reduce__', '__reduce_ex__', '__repr__', '__setattr__', '__sizeof__', '__state_schema_0', '__state_schema_1', '__str__', '__subclasshook__', '__weakref__', 'agents', 'clone', 'configuration', 'debug', 'debug_print', 'done', 'html_renderer', 'id', 'info', 'interpreter', 'logs', 'name', 'play', 'pool', 'render', 'renderer', 'reset', 'run', 'specification', 'state', 'step', 'steps', 'toJSON', 'train', 'version']
```

```python
print(env.steps[-1][0].observation.board)
```

```text
[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 1, 0, 1, 0, 0, 2, 0, 1, 0, 2, 0, 0, 2, 2, 1, 0, 1, 2, 1, 2, 1]
```

```python
print(env.steps[-1][0].observation.mark)
```

```text
1
```

```python
env.configuration
```

```text
{'episodeSteps': 1000,
 'actTimeout': 2,
 'runTimeout': 1200,
 'columns': 7,
 'rows': 6,
 'inarow': 4,
 'agentTimeout': 60,
 'timeout': 2}
```

#### Evaluación de los agentes
Para que los agentes echen una partida ejecutamos `env.run()`.

```python
env.run([agent_leftmost, agent_random])

# Muestra el juego
env.render(mode="ipython")
```

*Salida interactiva (animación o tabla): [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).*

```python
import numpy as np
def get_win_percentages(agent1, agent2, n_rounds=100):
    # Default Connect Four setup
    config = {'rows': 6, 'columns': 7, 'inarow': 4}
    # La primera mitad de las rondas, el agente1 tira primero
    outcomes = evaluate("connectx", [agent1, agent2], config, [], n_rounds//2)
    # y la otra mitad, el agente2 tira primero
    outcomes += [[b,a] for [a,b] in evaluate("connectx", [agent2, agent1], config, [], n_rounds-n_rounds//2)]
    print("Victorias Agente1:", np.round(outcomes.count([1,-1])/len(outcomes), 2), "%")
    print("Victorias Agente2::", np.round(outcomes.count([-1,1])/len(outcomes), 2), "%")
    print("Partidas erroneas del Agente1:", outcomes.count([None, 0]))
    print("Partidas erroneas del Agente2:", outcomes.count([0, None]))
```

```python
# get_win_percentages(agent1=agent_random, agent2=agent_random)
```

```python
# get_win_percentages(agent1=agent_middle, agent2=agent_random)
```

```python
# get_win_percentages(agent1=agent_leftmost, agent2=agent_random)
```

### Parte 2. Heurística
Aprenderemos a usar una *heurística* para compartir su conocimiento con el agente.

#### Árboles de juego
Como jugador humano, ¿cómo piensas el modo de jugar el juego? ¿Cómo sopesas los movimientos alternativos?

Para cada movimiento potencial, usted predice lo que probablemente hará su oponente en respuesta, junto con cómo respondería usted, y qué es probable que haga el oponente en ese momento, y así sucesivamente. Luego, eliges el movimiento que crees que es más probable que resulte en una victoria.

Podemos formalizar esta idea y representar todos los resultados posibles en un árbol de juego (completo).

*(Imagen del notebook original: [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).)*

El árbol del juego representa cada movimiento posible (por agente y oponente), comenzando con un tablero vacío. La primera fila muestra todos los movimientos posibles que puede hacer el agente (jugador rojo). A continuación, registramos cada movimiento que el oponente (jugador amarillo) puede hacer en respuesta, y así sucesivamente, hasta que cada rama llega al final del juego. (El árbol del juego para Conecta4 es bastante grande, por lo que solo mostramos una pequeña vista previa en la imagen de arriba).

#### Heurística del juego

¡El árbol de juegos completo tiene más de 4 billones de tableros diferentes! Entonces, en la práctica, nuestro agente solo trabaja con un pequeño subconjunto al planificar un movimiento.

Para asegurarnos de que el árbol incompleto siga siendo útil para el agente, utilizaremos una *heurística* (o *función heurística*). La heurística asigna puntajes a diferentes tableros de juego, donde estimamos que los tableros con puntajes más altos tienen más probabilidades de que el agente gane el juego.

Diseñarás la heurística en base a tu conocimiento del juego.

Por ejemplo, una heurística que podría funcionar razonablemente bien para Conecta4 analiza cada grupo de cuatro ubicaciones adyacentes en una línea (horizontal, vertical o diagonal) y asigna:

1000000 (1e6) puntos si el agente tiene cuatro fichas seguidas (ganó el agente),
1 punto si el agente llenó tres espacios y el espacio restante está vacío (el agente gana si llena el espacio vacío), y
-100 puntos si el oponente llenó tres lugares y el lugar restante está vacío (el oponente gana al llenar el lugar vacío).
Esto también se representa en la imagen de abajo.

*(Imagen del notebook original: [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).)*

¿Y cómo usará exactamente el agente la heurística? Considere que es el turno del agente, y está tratando de planificar un movimiento para el tablero de juego que se muestra en la parte superior de la figura a continuación. Hay siete movimientos posibles (uno para cada columna). Para cada movimiento, registramos el tablero de juego resultan
te.

Luego usamos la heurística para asignar una puntuación a cada tablero. Para hacer esto, buscamos en la cuadrícula y buscamos todas las ocurrencias del patrón en la heurística, similar a un rompecabezas de búsqueda de palabras. Cada ocurrencia modifica la puntuación. Por ejemplo:

*(Imagen del notebook original: [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).)*

El primer tablero (donde el agente juega en la columna 0) obtiene una puntuación de 2. Esto se debe a que el tablero contiene dos patrones distintos, cada uno de los cuales suma un punto a la puntuación (donde ambos están encerrados en un círculo en la imagen de arriba).
Al segundo tablero se le asigna una puntuación de 1.
El tercer tablero (donde juega el agente en la columna 2) obtiene una puntuación de 0. Esto se debe a que ninguno de los patrones de la heurística aparece en el tablero.
El primer tablero recibe la puntuación más alta, por lo que el agente seleccionará este movimiento. También es el mejor resultado para el agente, ya que tiene una victoria garantizada en solo un movimiento más. ¡Revise esto en la figura ahora, para asegurarse de que tiene sentido para usted!

La heurística funciona muy bien para este ejemplo específico, ya que empareja el mejor movimiento con la puntuación más alta. Es solo una de las muchas heurísticas que funciona razonablemente bien para crear un agente Connect Four, ¡y es posible que pueda diseñar una heurística que funcione mucho mejor!

En general, si no está seguro de cómo diseñar su heurística (es decir, cómo puntuar diferentes estados del juego o qué puntuaciones asignar a diferentes condiciones), a menudo lo mejor que puede hacer es simplemente hacer una suposición inicial y luego jugar. contra su agente. Esto le permitirá identificar casos específicos en los que su agente realiza malos movimientos, que luego puede corregir modificando la heurística.

#### Código de un agente de anticipación de un solo paso:

Ha de usar la heurística para asignar una puntuación a cada posible movimiento válido, y seleccione el movimiento que obtiene la puntuación más alta. (Si varios movimientos obtienen la puntuación más alta, seleccionamos uno al azar).
"Anticipación de un paso" se refiere al hecho de que el agente mira solo un paso (o movimiento) hacia el futuro, en lugar de mirar más profundamente en el árbol del juego.

Para definir este agente, usaremos las funciones en la celda de código a continuación. Estas funciones tendrán más sentido cuando las usemos para especificar el agente.

##### Funciones auxiliares

```python
def score_move(grid, col, mark, config):
  """Calcula la puntuacíon que se obtendría si el agente coloca ficha en la columna col"""
  next_grid = drop_piece(grid, col, mark, config)
  score = get_heuristic(next_grid, mark, config)
  return score
```

```python
def drop_piece(grid, col, mark, config):
  """Función auxiliar de score_move: representa el tablero si se ficha en la columna col"""
  next_grid = grid.copy()
  for row in range(config.rows-1, -1, -1):
    if next_grid[row][col] == 0:
      break
  next_grid[row][col] = mark
  return next_grid
```

La función principal es get_heuristic, que toma la cuadrícula, el marcador del jugador y la configuración del juego como argumentos.

El valor heurístico se calcula en base a la cantidad de "ventanas" (conjuntos de fichas contiguas) que cumplen ciertas condiciones heurísticas. Cuantas más ventanas de tres fichas tenga el jugador y menos ventanas de tres fichas tenga el oponente, mejor será el valor heurístico. Además, se le da un gran peso a las ventanas de cuatro fichas, ya que ganar el juego es el objetivo final. El valor heurístico final se calcula utilizando una combinación de la cantidad de ventanas de tres fichas del jugador, la cantidad de ventanas de tres fichas del oponente y la cantidad de ventanas de cuatro fichas del jugador.

```python
def get_heuristic(grid, mark, config):
  """Función auxiliar de score_move: calcula el valor de la heurística para el tablero"""
  num_threes = count_windows(grid, 3, mark, config)
  num_fours = count_windows(grid, 4, mark, config)
  num_threes_opp = count_windows(grid, 3, mark%2+1, config)
  score = num_threes - 1e2*num_threes_opp + 1e6*num_fours
  return score
```

 Las funciones `check_window` y `count_windows` trabajan conjuntamente para contar el número de ventanas que cumplen las condiciones heurísticas especificadas.

 * La función `check_window` toma una ventana, el número de fichas en la ventana, el marcador del jugador y la configuración del juego, y verifica si la ventana cumple las condiciones heurísticas.

 * La función `count_windows` recorre la cuadrícula en busca de ventanas en las direcciones horizontal, vertical, diagonal positiva y diagonal negativa, y utiliza la función check_window para contar las ventanas que cumplen las condiciones heurísticas.

```python
def count_windows(grid, num_discs, piece, config):
    """Función auxiliar de get_heuristic: calcula el valor de la heurística para el tablero"""
    num_windows = 0
    # horizontal
    for row in range(config.rows):
        for col in range(config.columns-(config.inarow-1)):
            window = list(grid[row, col:col+config.inarow])
            if check_window(window, num_discs, piece, config):
                num_windows += 1
    # vertical
    for row in range(config.rows-(config.inarow-1)):
        for col in range(config.columns):
            window = list(grid[row:row+config.inarow, col])
            if check_window(window, num_discs, piece, config):
                num_windows += 1
    # diagonal positiva
    for row in range(config.rows-(config.inarow-1)):
        for col in range(config.columns-(config.inarow-1)):
            window = list(grid[range(row, row+config.inarow), range(col, col+config.inarow)])
            if check_window(window, num_discs, piece, config):
                num_windows += 1
    # diagonal negativa
    for row in range(config.inarow-1, config.rows):
        for col in range(config.columns-(config.inarow-1)):
            window = list(grid[range(row, row-config.inarow, -1), range(col, col+config.inarow)])
            if check_window(window, num_discs, piece, config):
                num_windows += 1
    return num_windows
```

```python
def check_window(window, num_discs, piece, config):
  """Función auxiliar de count_windows: chequea si la ventana satisface las condiciones de la heurística"""
  return (window.count(piece) == num_discs and window.count(0) == config.inarow-num_discs)
```

##### Creación del agente

Los agentes siempre se crean como funciones de Python que reciben `obs` y `config`.

```python
def agent(obs, config):
    # Obtener lista de movimientos válidos
    valid_moves = [c for c in range(config.columns) if obs.board[c] == 0]
    # Convertir tablero en array de 2D de numpy
    grid = np.asarray(obs.board).reshape(config.rows, config.columns)
    # Asignar una puntuación a cada movimiento válido con la heurística
    scores = dict(zip(valid_moves, [score_move(grid, col, obs.mark, config) for col in valid_moves]))
    # Obtener la lista de movimientos que optimiza la puntuación.
    max_cols = [key for key in scores.keys() if scores[key] == max(scores.values())]
    # Elegir aleatoriamente entre las mejores jugadas
    return random.choice(max_cols)
```

En el código para el agente, comenzamos obteniendo una lista de movimientos válidos.

A continuación, convertimos el tablero de juego en un array numpy 2D. Para Conecta4, grid es un array con 6 filas y 7 columnas.

A continuación, la función `score_move()` calcula el valor de la heurística para cada movimiento válido. Utiliza un par de funciones auxiliares:

* `drop_piece()` devuelve la cuadrícula que resulta cuando el jugador deja caer su disco en la columna seleccionada.

* `get_heuristic()` calcula el valor de la heurística para el tablero proporcionado (cuadrícula), donde `mark` es la marca del agente. Esta función usa la función `count_windows()`, que cuenta el número de ventanas (de cuatro ubicaciones adyacentes en una fila, columna o diagonal) que cumplen condiciones específicas de la heurística.

  Específicamente, `count_windows(grid, num_discs, piece, config)` arroja el número de ventanas en el tablero de juego (grid) que contienen num_discs piezas del jugador (agente u oponente) con marca de pieza, y donde las ubicaciones restantes en la ventana están vacías. por ejemplo,

  * con `num_discs=4` y `piece=obs.mark%2+1 `cuenta la cantidad de veces que el agente obtuvo cuatro discos seguidos.
  * con `num_discs=3` y `piece=obs.mark%2+1` cuenta el número de ventanas en las que el oponente tiene tres discos, y la ubicación restante está vacía (el oponente gana al llenar el espacio vacío).




Finalmente, obtenemos la lista de columnas que maximizan la heurística y seleccionamos una (uniformemente) al azar.

En la siguiente celda de código, vemos el resultado de una ronda de juego contra un agente aleatorio.

```python
from kaggle_environments import make, evaluate

# Creación del entorno de juego
env = make("connectx")

# El agente secién creado juega contra el agente "random"
env.run([agent, "random"])

# Mostrar el juego
env.render(mode="ipython")
```

*Salida interactiva (animación o tabla): [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).*

Resultado jugando 100 rondas.

```python
get_win_percentages(agent1=agent, agent2=agent_leftmost)
```

```text
Victorias Agente1: 1.0 %
Victorias Agente2:: 0.0 %
Partidas erroneas del Agente1: 0
Partidas erroneas del Agente2: 0
```

Partidas del agente contra sí mismo

```python
from kaggle_environments import make, evaluate

# Create the game environment
env = make("connectx")

# Two random agents play one game round
env.run([agent, agent])

# Show the game
env.render(mode="ipython")
```

*Salida interactiva (animación o tabla): [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).*

100 partidas del agente contra sí mismo

```python
# get_win_percentages(agent1=agent, agent2=agent)
```

### Parte 3. Predicción de n jugadas

Considere los posibles movimientos en la siguiente figura.

*(Imagen del notebook original: [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).)*

Con una anticipación de un paso, el jugador rojo elige una de las columnas 5 o 6, cada una con un 50 % de probabilidad. Pero, la columna 5 es claramente un mal movimiento, ya que permite que el oponente gane el juego en solo un turno más.

Desafortunadamente, el agente no sabe esto, porque solo puede mirar un movimiento hacia el futuro.

Ahora, utilizaremos el algoritmo **minimax** para ayudar al agente a mirar más lejos en el futuro y tomar decisiones mejor informadas.

#### Algoritmo minimax

Nos gustaría profundizar en la información que nos proporciona el árbol árbol del juego. Por ahora, supongamos que trabajamos con una profundidad de 3. De esta manera, al decidir su movimiento, el agente considera todos los posibles tableros de juego que pueden resultar de

1.   el movimiento del agente,
2.   el movimiento del oponente, y
3.   siguiente movimiento del agente.

Trabajaremos con un ejemplo visual. Para simplificar, asumimos que en cada turno, tanto el agente como el oponente tienen solo dos movimientos posibles. Cada uno de los rectángulos azules de la siguiente figura corresponde a un tablero de juego diferente.

*(Imagen del notebook original: [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).)*

Hemos etiquetado cada uno de los "nodos hoja" en la parte inferior del árbol con la puntuación de la heurística. (Usamos puntajes inventados en la figura. En el código, usaremos la misma heurística del tutorial anterior). Como antes, el tablero de juego actual está en la parte superior de la figura y el objetivo del agente es terminar con una puntuación lo más alta posible.

Pero tenga en cuenta que el agente ya no tiene control total sobre su puntuación: después de que el agente hace su movimiento, el oponente selecciona su propio movimiento. ¡Y la selección del oponente puede resultar desastrosa para el agente! En particular,

* Si el agente elige la rama izquierda, el oponente puede forzar una puntuación de -1.
* Si el agente elige la rama correcta, el oponente puede forzar una puntuación de +10.

¡Tómese el tiempo ahora para verificar esto en la figura, para asegurarse de que tenga sentido para usted!

Con esto en mente, podría argumentar que la rama derecha es la mejor opción para el agente, ya que es la opción menos arriesgada. Sin embargo, renuncia a la posibilidad de obtener la puntuación grande (+40) a la que solo se puede acceder en la rama izquierda, pero también garantiza que el agente obtenga al menos +10 puntos.

Esta es la idea principal detrás del algoritmo minimax: el agente elige movimientos para obtener una puntuación lo más alta posible, y asume que el oponente contrarrestará esto eligiendo movimientos para obligar a que la puntuación sea lo más baja posible. Es decir, el agente y el oponente tienen objetivos opuestos y suponemos que el oponente juega de manera óptima.

Entonces, en la práctica, ¿cómo usa el agente esta suposición para seleccionar un movimiento? Ilustramos el proceso de pensamiento del agente en la siguiente figura.

*(Imagen del notebook original: [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).)*

En el ejemplo, minimax asigna al movimiento de la izquierda una puntuación de -1, y al de la derecha, de +10. Entonces, el agente seleccionará el movimiento a la derecha.

#### Implementación en el código

Las funciones `drop_piece` y `check_window` se reutilizan sin cambios.

Sin embargo, necesitaremos modificar ligeramente la heurística del tutorial anterior, ya que el oponente ahora puede modificar el tablero de juego.

*(Imagen del notebook original: [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).)*

En particular, debemos verificar si el oponente ha ganado el juego jugando un disco. La nueva heurística analiza cada grupo de cuatro ubicaciones adyacentes en una línea (horizontal, vertical o diagonal) y asigna:

* 1000000 (1e6) puntos si el agente tiene cuatro fichas seguidas (ganó el agente),
* 1 punto si el agente llenó tres espacios y el espacio restante está vacío (el agente gana si llena el espacio vacío),
* -100 puntos si el oponente llenó tres espacios y el espacio restante está vacío (el oponente gana al llenar el espacio vacío), y
* -10000 (-1e4) puntos si el oponente tiene cuatro discos seguidos (ganó el oponente).

Esto se define añadiendo una nueva línea a la función `get_heuristic`.

```python
def get_heuristic_n(grid, mark, config):
    """Función auxiliar de score_move: calcula el valor de la heurística para el tablero"""
    num_threes = count_windows(grid, 3, mark, config)
    num_fours = count_windows(grid, 4, mark, config)
    num_threes_opp = count_windows(grid, 3, mark%2+1, config)
    # ¡Nueva línea!
    num_fours_opp = count_windows(grid, 4, mark%2+1, config)
    score = num_threes - 1e2*num_threes_opp - 1e4*num_fours_opp + 1e6*num_fours
    return score
```

La función que determina ahora el score es minimax, no get_heuristic

```python
def score_move_n(grid, col, mark, config, nsteps):
    """Calcula la puntuacíon que se obtendría si el agente coloca ficha en la columna col"""
    next_grid = drop_piece(grid, col, mark, config)
    # score = get_heuristic(next_grid, mark, config)
    score = minimax(next_grid, nsteps-1, False, mark, config)
    return score
```

Minimax utiliza estas dos funciones auxiliares:

```python
def is_terminal_window(window, config):
    """Verifica si el agente o el oponente han ganado ya la partida con el estado de la ventana"""
    return window.count(1) == config.inarow or window.count(2) == config.inarow
```

```python
def is_terminal_node(grid, config):
    """Verifica si el juego ha terminado"""
    # Verifica fin de partida con resultado tablas (empate)
    if list(grid[0, :]).count(0) == 0:
        return True
    # Verifica si el agente ha ganado: horizontal, vertical, o diagonal
    # horizontal
    for row in range(config.rows):
        for col in range(config.columns-(config.inarow-1)):
            window = list(grid[row, col:col+config.inarow])
            if is_terminal_window(window, config):
                return True
    # vertical
    for row in range(config.rows-(config.inarow-1)):
        for col in range(config.columns):
            window = list(grid[row:row+config.inarow, col])
            if is_terminal_window(window, config):
                return True
    # diagonal positivo
    for row in range(config.rows-(config.inarow-1)):
        for col in range(config.columns-(config.inarow-1)):
            window = list(grid[range(row, row+config.inarow), range(col, col+config.inarow)])
            if is_terminal_window(window, config):
                return True
    # diagonal negativo
    for row in range(config.inarow-1, config.rows):
        for col in range(config.columns-(config.inarow-1)):
            window = list(grid[range(row, row-config.inarow, -1), range(col, col+config.inarow)])
            if is_terminal_window(window, config):
                return True
    return False
```

Minimax se define así:

```python
def minimax(node, depth, maximizingPlayer, mark, config):
    is_terminal = is_terminal_node(node, config)
    valid_moves = [c for c in range(config.columns) if node[0][c] == 0]
    if depth == 0 or is_terminal:
        return get_heuristic_n(node, mark, config)
    if maximizingPlayer:
        value = -np.Inf
        for col in valid_moves:
            child = drop_piece(node, col, mark, config)
            value = max(value, minimax(child, depth-1, False, mark, config))
        return value
    else:
        value = np.Inf
        for col in valid_moves:
            child = drop_piece(node, col, mark%2+1, config)
            value = min(value, minimax(child, depth-1, True, mark, config))
        return value
```

Finalmente, implementamos el agente minimax en el formato de competición. La variable N_STEPS se utiliza para establecer la profundidad del árbol.

```python
# Profundidad de visión en el árbol. Cuanta mayor profundidad más tardará en ejecutarse
N_STEPS = 3

def agent3pasos(obs, config):
    # Get list of valid moves
    valid_moves = [c for c in range(config.columns) if obs.board[c] == 0]
    # Convert the board to a 2D grid
    grid = np.asarray(obs.board).reshape(config.rows, config.columns)
    # Use the heuristic to assign a score to each possible board in the next step
    scores = dict(zip(valid_moves, [score_move_n(grid, col, obs.mark, config, N_STEPS) for col in valid_moves]))
    # Get a list of columns (moves) that maximize the heuristic
    max_cols = [key for key in scores.keys() if scores[key] == max(scores.values())]
    # Select at random from the maximizing columns
    return random.choice(max_cols)
```

```python
from kaggle_environments import make, evaluate

# Create the game environment
env = make("connectx")

# Two random agents play one game round
env.run([agent3pasos, "random"])

# Show the game
env.render(mode="ipython")
```

*Salida interactiva (animación o tabla): [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).*

```python
# get_win_percentages(agent1=agent3pasos, agent2="random", n_rounds=50)
```

Ponemos a jugar el agente de 3 pasos de previsión frente al que juega a un paso

```python
from kaggle_environments import make, evaluate

# Create the game environment
env = make("connectx")

# Two random agents play one game round
env.run([agent3pasos, agent])

# Show the game
env.render(mode="ipython")
```

*Salida interactiva (animación o tabla): [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).*

```python
# get_win_percentages(agent1=agent3pasos, agent2=agent, n_rounds=50)
```

### Parte 4. Aprendizaje reforzado

Hasta ahora, nuestros agentes se han basado en información detallada sobre cómo jugar el juego. ¡La heurística realmente brinda mucha orientación sobre cómo seleccionar movimientos!

En este tutorial, aprenderá a usar el aprendizaje por refuerzo para crear un agente inteligente sin el uso de una heurística. En su lugar, refinaremos gradualmente la estrategia del agente con el tiempo, simplemente jugando e intentando maximizar la tasa de ganancias.

En este cuaderno, no podremos explorar este campo complejo en detalle, pero aprenderá sobre el panorama general y explorará el código que puede usar para capacitar a su propio agente.

#### Redes neuronales

Es difícil llegar a una heurística perfecta. Mejorar la heurística generalmente implica jugar el juego muchas veces, para determinar casos específicos en los que el agente podría haber tomado mejores decisiones. Y puede resultar difícil interpretar qué es exactamente lo que está fallando y, en última instancia, corregir los errores antiguos sin introducir accidentalmente otros nuevos.

¿No sería mucho más fácil si tuviéramos una forma más sistemática de mejorar la experiencia de juego del agente?

En este tutorial, con este objetivo, reemplazaremos la heurística con una red neuronal.

La red acepta la placa actual como entrada. Y genera una probabilidad para cada movimiento posible.

*(Imagen del notebook original: [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).)*

Luego, el agente selecciona un movimiento tomando muestras de estas probabilidades. Por ejemplo, para el tablero de juego de la imagen de arriba, el agente selecciona la columna 4 con un 50 % de probabilidad.

De esta manera, para codificar una buena estrategia de juego, solo necesitamos modificar los pesos de la red para que, para cada tablero de juego posible, asigne mayores probabilidades a mejores movimientos.

Al menos en teoría, ese es nuestro objetivo. En la práctica, no comprobaremos si ese es el caso, ya que recuerda que Connect Four tiene más de 4 billones de tableros de juego posibles.

#### Configuración

¿Cómo podemos abordar la tarea de modificar los pesos de la red, en la práctica? Este es el enfoque que tomaremos en esta lección:

* Después de cada movimiento, le damos al agente una recompensa que le dice qué tan bien lo hizo:
 * Si el agente gana la partida en esa jugada, le damos una recompensa de +1.
 * De lo contrario, si el agente realiza un movimiento inválido (que finaliza el juego), le otorgamos una recompensa de -10.
 * De lo contrario, si el oponente gana el juego en su siguiente movimiento (es decir, el agente no pudo evitar que su oponente ganara), le damos al agente una recompensa de -1.
 * De lo contrario, el agente obtiene una recompensa de 1/42.

* Al final de cada juego, el agente suma su recompensa. Nos referimos a la suma de recompensas como la recompensa acumulada del agente.
 * Por ejemplo, si el juego duró 8 movimientos (cada jugador jugó cuatro veces) y el agente finalmente ganó, entonces su recompensa acumulada es 3*(1/42) + 1.
 * Si el juego duró 11 movimientos (y el oponente fue primero, por lo que el agente jugó cinco veces) y el oponente ganó en su movimiento final, entonces la recompensa acumulada del agente es 4*(1/42) - 1.
 * Si el juego termina en empate, entonces el agente jugó exactamente 21 movimientos y obtiene una recompensa acumulada de 21*(1/42).
 * Si el juego duró 7 movimientos y terminó con el agente seleccionando un movimiento inválido, el agente obtiene una recompensa acumulada de 3*(1/42) - 10.

Nuestro objetivo es encontrar los pesos de la red neuronal que (en promedio) maximicen la recompensa acumulada del agente.

Esta idea de usar la recompensa para rastrear el desempeño de un agente es una idea central en el campo del aprendizaje por refuerzo. Una vez que definimos el problema de esta manera, podemos usar cualquiera de una variedad de algoritmos de aprendizaje por refuerzo para producir un agente.

Aprendizaje reforzado

Hay muchos algoritmos de aprendizaje por refuerzo diferentes, como DQN, A2C y PPO, entre otros. Todos estos algoritmos usan un proceso similar para producir un agente:

     Inicialmente, los pesos se establecen en valores aleatorios.

     A medida que el agente juega, el algoritmo prueba continuamente nuevos valores para los pesos, para ver cómo se ve afectada la recompensa acumulada, en promedio. Con el tiempo, después de jugar muchos juegos, tenemos una buena idea de cómo los pesos afectan la recompensa acumulada, y el algoritmo se establece en los pesos que funcionan mejor.
         Por supuesto, hemos pasado por alto los detalles aquí, y hay mucha complejidad involucrada en este proceso. ¡Por ahora, nos enfocamos en el panorama general!

     De esta forma, terminaremos con un agente que intenta ganar la partida (para que obtenga la recompensa final de +1, y evita el -1 y el -10) e intenta que la partida dure el mayor tiempo posible (para que que cobra la bonificación de 1/42 tantas veces como pueda).
         Podría argumentar que realmente no tiene sentido querer que el juego dure tanto como sea posible; esto podría resultar en un agente muy ineficiente que no realiza jugadas ganadoras obvias al principio del juego. Y, su intuición sería correcta: ¡esto hará que el agente tarde más en realizar un movimiento ganador! La razón por la que incluimos la bonificación de 1/42 es para ayudar a los algoritmos que usaremos a converger mejor. La discusión adicional está fuera del alcance de este curso, pero puede obtener más información leyendo sobre el "problema de asignación de crédito temporal" y la "conformación de recompensas".

En la siguiente sección, usaremos el algoritmo de optimización de políticas proximales (PPO) para crear un agente.

Código

Hay muchas implementaciones excelentes de algoritmos de aprendizaje por refuerzo en línea. En este curso, usaremos Stable-Baselines3.

Hay un poco de trabajo adicional que debemos hacer para que el entorno sea compatible con Stable Baselines. Para esto, definimos la clase ConnectFourGym a continuación. Esta clase implementa ConnectX como un entorno OpenAI Gym y utiliza varios métodos:

     reset() se llamará al comienzo de cada juego. Devuelve el tablero de juego inicial como una matriz numérica 2D con 6 filas y 7 columnas.
     change_reward() personaliza las recompensas que recibe el agente. (La competencia ya tiene su propio sistema de recompensas que se utilizan para clasificar a los agentes, y este método cambia los valores para que coincidan con el sistema de recompensas que diseñamos).
     step() se usa para reproducir la elección de acción del agente (suministrada como acción), junto con la respuesta del oponente. Vuelve:
         el tablero de juego resultante (como una matriz numpy),
         la recompensa del agente (solo del movimiento más reciente: uno de +1, -10, -1 o 1/42), y
         si el juego ha terminado o no (si el juego ha terminado, done=True; de lo contrario, done=False).

Para obtener más información sobre cómo definir entornos, consulte la documentación aquí.

```python
import random
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%matplotlib inline

import gym
from kaggle_environments import make, evaluate
from gym import spaces

class ConnectFourGym(gym.Env):
    def __init__(self, agent2="random"):
        ks_env = make("connectx", debug=True)
        self.env = ks_env.train([None, agent2])
        self.rows = ks_env.configuration.rows
        self.columns = ks_env.configuration.columns
        # Learn about spaces here: http://gym.openai.com/docs/#spaces
        self.action_space = spaces.Discrete(self.columns)
        self.observation_space = spaces.Box(low=0, high=2,
                                            shape=(1,self.rows,self.columns), dtype=int)
        # Tuple corresponding to the min and max possible rewards
        self.reward_range = (-10, 1)
        # StableBaselines throws error if these are not defined
        self.spec = None
        self.metadata = None
    def reset(self):
        self.obs = self.env.reset()
        return np.array(self.obs['board']).reshape(1,self.rows,self.columns)
    def change_reward(self, old_reward, done):
        if old_reward == 1: # The agent won the game
            return 1
        elif done: # The opponent won the game
            return -1
        else: # Reward 1/42
            return 1/(self.rows*self.columns)
    def step(self, action):
        # Check if agent's move is valid
        is_valid = (self.obs['board'][int(action)] == 0)
        if is_valid: # Play the move
            self.obs, old_reward, done, _ = self.env.step(int(action))
            reward = self.change_reward(old_reward, done)
        else: # End the game and penalize agent
            reward, done, _ = -10, True, {}
        return np.array(self.obs['board']).reshape(1,self.rows,self.columns), reward, done, _
```

```python
# Create ConnectFour environment
env = ConnectFourGym(agent2="random")
```

```python
import torch as th
import torch.nn as nn
```

```python
# !pip install "stable-baselines3"
# !pip install Shimmy
```

```python
from stable_baselines3 import PPO
from stable_baselines3.common.torch_layers import BaseFeaturesExtractor

# Neural network for predicting action values
class CustomCNN(BaseFeaturesExtractor):

    def __init__(self, observation_space: gym.spaces.Box, features_dim: int=128):
        super(CustomCNN, self).__init__(observation_space, features_dim)
        # CxHxW images (channels first)
        n_input_channels = observation_space.shape[0]
        self.cnn = nn.Sequential(
            nn.Conv2d(n_input_channels, 32, kernel_size=3, stride=1, padding=0),
            nn.ReLU(),
            nn.Conv2d(32, 64, kernel_size=3, stride=1, padding=0),
            nn.ReLU(),
            nn.Flatten(),
        )

        # Compute shape by doing one forward pass
        with th.no_grad():
            n_flatten = self.cnn(
                th.as_tensor(observation_space.sample()[None]).float()
            ).shape[1]

        self.linear = nn.Sequential(nn.Linear(n_flatten, features_dim), nn.ReLU())

    def forward(self, observations: th.Tensor) -> th.Tensor:
        return self.linear(self.cnn(observations))

policy_kwargs = dict(
    features_extractor_class=CustomCNN,
)

# Initialize agent
model = PPO("CnnPolicy", env, policy_kwargs=policy_kwargs, verbose=0)
```

```python
# Train agent
# model.learn(total_timesteps=60000)
```

```python
# model.save("/content/drive/MyDrive/Colab Notebooks/RRNN/Modelos/conecta4_pytorch")
```

```python
# Cargar el modelo desde el archivo guardado
from stable_baselines3 import PPO
model = PPO.load("/content/drive/MyDrive/Colab Notebooks/RRNN/Modelos/conecta4_pytorch")
```

```python
def agent1(obs, config):
    # Use the best model to select a column
    col, _ = model.predict(np.array(obs['board']).reshape(1, 6,7))
    # Check if selected column is valid
    is_valid = (obs['board'][int(col)] == 0)
    # If not valid, select random move.
    if is_valid:
        return int(col)
    else:
        return random.choice([col for col in range(config.columns) if obs.board[int(col)] == 0])
```

```python
# Create the game environment
env = make("connectx")

# Two random agents play one game round
env.run([agent1, "random"])

# Show the game
env.render(mode="ipython")
```

*Salida interactiva (animación o tabla): [verla en Colab](https://colab.research.google.com/drive/1penOmojACBhkhdS5hN8PlowphSSeNYgF).*

```python
# get_win_percentages(agent1=agent1, agent2="random")
```
