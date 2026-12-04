<!-- notebook -->
# Notebook: Aprendizaje Reforzado

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1PsupPpWLHuktMFIERlE_doQg91EYleOt)*

## 1. ¿Qué es el Aprendizaje Reforzado?
El aprendizaje reforzado (o reinforcement learning, RL) es una rama del aprendizaje automático en la que un agente aprende a tomar decisiones óptimas mediante interacción con un entorno. A través de prueba y error, el agente realiza acciones y recibe recompensas o castigos en función de las consecuencias de esas acciones.

## Componentes clave del aprendizaje reforzado:
* **Agente**: quien toma decisiones (el que aprende).

* **Entorno (environment)**: el sistema con el que interactúa el agente.

* **Estado (state)**: situación actual del entorno.

* **Acción (action)**: elección del agente que afecta al entorno.

* **Recompensa (reward)**: señal numérica que indica el valor de una acción en un estado dado.

* **Política (policy)**: estrategia que usa el agente para decidir acciones.

* **Función de valor:** estima lo buena que es una determinada situación (o acción) a largo plazo.

## 2. Q - Learning

Ya hemos visto de que se compone el aprendizaje reforzado, por lo que solo hace falta que vayamos creando cada una de las partes.

Empezamos por el **Entorno**

```python
import numpy as np
import random

class GridWorld:
    def __init__(self, size=(4, 4), start=(0, 0), goal=(0, 3), obstacles=[]):
        self.size = size
        self.start = start
        self.goal = goal
        self.obstacles = obstacles
        self.reset()

    def reset(self):
        self.state = self.start
        return self.state

    def is_terminal(self, state):
        return state == self.goal

    def get_actions(self):
        return ['up', 'down', 'left', 'right']

    def step(self, action):
        i, j = self.state
        if action == 'up':
            i = max(i - 1, 0)
        elif action == 'down':
            i = min(i + 1, self.size[0] - 1)
        elif action == 'left':
            j = max(j - 1, 0)
        elif action == 'right':
            j = min(j + 1, self.size[1] - 1)

        next_state = (i, j)
        reward = -1
        done = False

        if next_state in self.obstacles:
            next_state = self.state  # no se mueve
        elif next_state == self.goal:
            reward = 10
            done = True

        self.state = next_state
        return next_state, reward, done
```

Aquí inicializo la Q-Table

```python
actions = ['up', 'down', 'left', 'right']
q_table = {}

for i in range(4):
    for j in range(4):
        q_table[(i, j)] = {a: 0.0 for a in actions}
```

```python
alpha = 0.1     # tasa de aprendizaje
gamma = 0.9     # factor de descuento
epsilon = 0.2   # probabilidad de explorar

env = GridWorld(obstacles=[(1,1), (2,1),(2,2),(0,2)])

def choose_action(state):
    if random.random() < epsilon:
        return random.choice(actions)
    else:
        return max(q_table[state], key=q_table[state].get)

for episode in range(200):
    state = env.reset()
    done = False

    while not done:
        action = choose_action(state)
        next_state, reward, done = env.step(action)
        best_next = max(q_table[next_state], key=q_table[next_state].get)
        q_table[state][action] += alpha * (reward + gamma * q_table[next_state][best_next] - q_table[state][action])
        state = next_state
```

```python
policy = {}

for state in q_table:
    policy[state] = max(q_table[state], key=q_table[state].get)

# Mostrar la política
for i in range(4):
    row = ''
    for j in range(4):
        if (i,j) in env.obstacles:
            row += ' XX '
        elif (i,j) == env.goal:
            row += ' GO '
        else:
            row += ' ' + policy[(i,j)][0].upper() + '  '
    print(row)
```

```text
 D   L   XX  GO 
 D   XX  R   U  
 D   XX  XX  U  
 R   R   R   U
```

```python
q_table[3,1]
```

```text
{'up': 0.40592131711637847,
 'down': 0.32196805137417217,
 'left': -0.7302907753314741,
 'right': 3.1219831397970315}
```

```python
import matplotlib.pyplot as plt
```

```python
import matplotlib.pyplot as plt
import numpy as np

# Dimensiones del grid
rows, cols = 4, 4

fig, ax = plt.subplots(figsize=(6, 6))

# Dibujar la cuadrícula
for i in range(rows + 1):
    ax.axhline(i, color='black', lw=2)
for j in range(cols + 1):
    ax.axvline(j, color='black', lw=2)

# Mapeo de acciones a vectores de movimiento para las flechas (dx, dy)
# Nota: en matplotlib 'y' va hacia arriba, pero en nuestro grid i=0 es la fila superior.
# Por lo tanto, 'up' disminuye i (mueve hacia arriba en el gráfico, que es dirección positiva de Y en el grid invertido)
action_vectors = {
    'up': (0, 0.3),
    'down': (0, -0.3),
    'left': (-0.3, 0),
    'right': (0.3, 0)
}

for i in range(rows):
    for j in range(cols):
        # Coordenadas del centro de la celda en el gráfico (invertimos el eje Y para que la fila 0 esté arriba)
        x_c = j + 0.5
        y_c = (rows - 1 - i) + 0.5

        state = (i, j)

        if state in env.obstacles:
            # Dibujar obstáculo
            ax.add_patch(plt.Rectangle((j, rows - 1 - i), 1, 1, color='gray'))
            ax.text(x_c, y_c, 'XX', color='white', ha='center', va='center', fontweight='bold')
        elif state == env.goal:
            # Dibujar objetivo
            ax.add_patch(plt.Rectangle((j, rows - 1 - i), 1, 1, color='lightgreen'))
            ax.text(x_c, y_c, 'GOAL', color='black', ha='center', va='center', fontweight='bold')
        else:
            # Dibujar la flecha de la política óptima
            opt_action = policy[state]
            dx, dy = action_vectors[opt_action]
            ax.arrow(x_c - dx/2, y_c - dy/2, dx, dy, head_width=0.1, head_length=0.1, fc='blue', ec='blue')

# Ajustes de visualización
ax.set_xlim(0, cols)
ax.set_ylim(0, rows)
ax.set_xticks(range(cols))
ax.set_yticks(range(rows))
ax.set_xticklabels([])
ax.set_yticklabels([])
ax.set_aspect('equal')
plt.title("Política Aprendida en GridWorld (Q-Learning)", fontsize=14, fontweight='bold')
plt.gca().invert_yaxis() # Invertimos para que la fila 0 esté arriba
plt.show()
```

![Salida de la celda 11](entradas/aprendizaje-reforzado/notebook/celda11-1.png)

### Ejercicios

1. Modifica el entorno para que el objetivo esté en (0, 3) y entrena de nuevo.
2. Añade más obstáculos y observa el comportamiento.
3. Cambia la política de exploración (`epsilon`) y compara resultados.
4. Cambia la recompensa final (por ejemplo, a 50) y observa el efecto.
5. Implementa una versión visual con `matplotlib` (avanzado).

## 2.1 MountainCar

Para este ejercicio usaremos una librería diseñada por OpenAI para este tipo de ejercicios, la recomendación es hacerlo en spyder o jupyter, ya que en colab, parece que da problemas.

Os dejo la documentación del ejercicio: [Mountain Car Documentación](https://gymnasium.farama.org/environments/classic_control/mountain_car/)

```python
import gymnasium as gym
import numpy as np

# Crear el entorno
env = gym.make('MountainCar-v0')

N_BINS = 20
rng = np.random.default_rng(42)

# Función para discretizar el espacio continuo
def discretizar(estado):
    proporcion = (estado - env.observation_space.low) / (env.observation_space.high - env.observation_space.low)
    indices = np.clip((proporcion * N_BINS).astype(np.int32), 0, N_BINS - 1)
    return tuple(indices)

# Inicializar la Q-table
q_table = rng.uniform(low=-1, high=1, size=(N_BINS, N_BINS, env.action_space.n))

# Hiperparámetros
tasa_aprendizaje = 0.1
factor_descuento = 0.95
episodios = 5000
epsilon = 1.0                 # empieza explorando al 100 %
epsilon_min = 0.05
decaimiento_epsilon = (epsilon - epsilon_min) / (episodios * 0.6)

listado_recompensas = []
exitos = 0

# Entrenamiento
for episodio in range(episodios):
    estado_continuo, _ = env.reset()
    estado = discretizar(estado_continuo)
    final = False
    recompensa_total = 0

    while not final:
        # Política epsilon-greedy
        if rng.random() < epsilon:
            accion = env.action_space.sample()
        else:
            accion = int(np.argmax(q_table[estado]))

        nuevo_estado_continuo, recompensa, terminado, truncado, _ = env.step(accion)
        final = terminado or truncado
        nuevo_estado = discretizar(nuevo_estado_continuo)

        # Actualización Q-learning (si se llega a la meta, no hay futuro que sumar)
        if terminado:
            objetivo = recompensa
        else:
            objetivo = recompensa + factor_descuento * np.max(q_table[nuevo_estado])
        q_table[estado + (accion,)] += tasa_aprendizaje * (objetivo - q_table[estado + (accion,)])

        estado = nuevo_estado
        recompensa_total += recompensa

    if terminado:
        exitos += 1
    epsilon = max(epsilon_min, epsilon - decaimiento_epsilon)
    listado_recompensas.append(recompensa_total)

    # Mostrar progreso cada 500 episodios
    if (episodio + 1) % 500 == 0:
        media = np.mean(listado_recompensas[-100:])
        print(f"Episodio {episodio + 1:>5} | Recompensa media (últimos 100): {media:7.1f} | "
              f"Éxitos acumulados: {exitos} | epsilon: {epsilon:.2f}")

env.close()
```

```text
Episodio   500 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.84
```

```text
Episodio  1000 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.68
Episodio  1500 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.53
Episodio  2000 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 3 | epsilon: 0.37
Episodio  2500 | Recompensa media (últimos 100):  -198.9 | Éxitos acumulados: 66 | epsilon: 0.21
Episodio  3000 | Recompensa media (últimos 100):  -193.7 | Éxitos acumulados: 165 | epsilon: 0.05
Episodio  3500 | Recompensa media (últimos 100):  -189.4 | Éxitos acumulados: 461 | epsilon: 0.05
Episodio  4000 | Recompensa media (últimos 100):  -182.4 | Éxitos acumulados: 748 | epsilon: 0.05
Episodio  4500 | Recompensa media (últimos 100):  -170.6 | Éxitos acumulados: 1077 | epsilon: 0.05
Episodio  5000 | Recompensa media (últimos 100):  -164.5 | Éxitos acumulados: 1476 | epsilon: 0.05
```

```python
!pip install "gymnasium[classic-control]"
```

```text
Requirement already satisfied: gymnasium[classic-control] in /usr/local/lib/python3.13/dist-packages (1.4.0)
Requirement already satisfied: numpy>=1.22.0 in /usr/local/lib/python3.13/dist-packages (from gymnasium[classic-control]) (2.4.6)
Requirement already satisfied: cloudpickle>=1.2.0 in /usr/local/lib/python3.13/dist-packages (from gymnasium[classic-control]) (3.1.2)
Requirement already satisfied: typing-extensions>=4.12.0 in /usr/local/lib/python3.13/dist-packages (from gymnasium[classic-control]) (4.16.0)
Requirement already satisfied: farama-notifications>=0.0.1 in /usr/local/lib/python3.13/dist-packages (from gymnasium[classic-control]) (0.0.6)
Collecting pygame-ce>=2.1.3 (from gymnasium[classic-control])
  Downloading pygame_ce-2.5.8-cp313-cp313-manylinux2014_x86_64.manylinux_2_17_x86_64.whl.metadata (11 kB)
Downloading pygame_ce-2.5.8-cp313-cp313-manylinux2014_x86_64.manylinux_2_17_x86_64.whl (12.1 MB)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 12.1/12.1 MB 33.3 MB/s  0:00:00
Installing collected packages: pygame-ce
Successfully installed pygame-ce-2.5.8
```

```python
import matplotlib.pyplot as plt

media_movil = np.convolve(listado_recompensas, np.ones(100) / 100, mode='valid')

plt.figure(figsize=(10, 4))
plt.plot(listado_recompensas, alpha=0.3, label='Recompensa por episodio')
plt.plot(range(99, episodios), media_movil, label='Media móvil (100 episodios)')
plt.xlabel('Episodio')
plt.ylabel('Recompensa total')
plt.title('Curva de aprendizaje')
plt.legend()
plt.show()
```

![Salida de la celda 17](entradas/aprendizaje-reforzado/notebook/celda17-1.png)

```python
from matplotlib import animation
from IPython.display import HTML

# Entorno nuevo que devuelve imágenes
env = gym.make('MountainCar-v0', render_mode='rgb_array')
estado_continuo, _ = env.reset()
estado = discretizar(estado_continuo)
fotogramas = [env.render()]
final = False

# El agente juega sin explorar: siempre la mejor acción de la Q-table
while not final:
    accion = int(np.argmax(q_table[estado]))
    estado_continuo, recompensa, terminado, truncado, _ = env.step(accion)
    estado = discretizar(estado_continuo)
    fotogramas.append(env.render())
    final = terminado or truncado

env.close()
print("¡Meta alcanzada!" if terminado else "No ha llegado a la meta")
print(f"Pasos: {len(fotogramas) - 1}")

# Crear la animación
fig, ax = plt.subplots(figsize=(6, 4))
ax.axis('off')
imagen = ax.imshow(fotogramas[0])

def actualizar(i):
    imagen.set_data(fotogramas[i])
    ax.set_title(f'Paso {i}')
    return [imagen]

anim = animation.FuncAnimation(fig, actualizar, frames=len(fotogramas), interval=30)
plt.close()
HTML(anim.to_jshtml())
```

*Salida interactiva (animación o tabla): [verla en Colab](https://colab.research.google.com/drive/1PsupPpWLHuktMFIERlE_doQg91EYleOt).*

## Ejercicios


### 1. Modifica el número de bins de discretización

- Cambia el número de divisiones del espacio de estados (actualmente es 20) a 10, 30 y 50.
- Ejecuta el entrenamiento con cada configuración.
- ¿Cómo afecta al rendimiento y al tiempo de entrenamiento? ¿Qué conclusiones sacas?


### 2. Explora diferentes estrategias de exploración

- Sustituye la política actual basada en `randint` por una política **epsilon-greedy**.
- Haz que el valor de `epsilon` comience en 1 y decaiga linealmente hasta 0.01 a lo largo de los episodios.
- Compara los resultados obtenidos con esta política frente a la anterior.


### 3. Visualización de la política aprendida

- Una vez entrenado el agente, extrae la **acción óptima** en cada celda del espacio discreto.
- Muestra esa información usando un `heatmap` con `matplotlib`.
- ¿Se aprecia alguna estrategia coherente del agente?


### 4. Cambia el entorno

- Sustituye `MountainCar-v0` por `CartPole-v1`.[Documentación necesaria](https://www.gymlibrary.dev/environments/classic_control/cart_pole/)
- Ajusta el código para que funcione correctamente con este nuevo entorno.
- ¿Qué diferencias encuentras entre ambos entornos en cuanto a:
  - Discretización
  - Recompensas
  - Estabilidad del entrenamiento?


### 5. Gráfica de recompensas

- Crea una gráfica que muestre la recompensa promedio obtenida **cada 100 episodios**.
- Interpreta el resultado. ¿Está mejorando el agente con el entrenamiento?


### 6. Guarda y carga la Q-table

- Guarda la Q-table en un archivo `.npy` al finalizar el entrenamiento.
- Crea otro script o celda que cargue dicha tabla y reproduzca el comportamiento aprendido (sin reentrenar).
- Comprueba si el agente conserva el comportamiento aprendido.

```python
# Ejercicio 1:


N_BINS_vector = [10,30,50]
rng = np.random.default_rng(42)



# Función para discretizar el espacio continuo
def discretizar(estado):
    proporcion = (estado - env.observation_space.low) / (env.observation_space.high - env.observation_space.low)
    indices = np.clip((proporcion * N_BINS).astype(np.int32), 0, N_BINS - 1)
    return tuple(indices)

def entrenar(N_BINS):
    # Inicializar la Q-table
    q_table = rng.uniform(low=-1, high=1, size=(N_BINS, N_BINS, env.action_space.n))


    listado_recompensas = []
    exitos = 0
    # Hiperparámetros
    tasa_aprendizaje = 0.1
    factor_descuento = 0.95
    episodios = 5000
    epsilon = 1.0                 # empieza explorando al 100 %
    epsilon_min = 0.05
    decaimiento_epsilon = (epsilon - epsilon_min) / (episodios * 0.6)


    # Entrenamiento
    for episodio in range(episodios):
        estado_continuo, _ = env.reset()
        estado = discretizar(estado_continuo)
        final = False
        recompensa_total = 0

        while not final:
            # Política epsilon-greedy
            if rng.random() < epsilon:
                accion = env.action_space.sample()
            else:
                accion = int(np.argmax(q_table[estado]))

            nuevo_estado_continuo, recompensa, terminado, truncado, _ = env.step(accion)
            final = terminado or truncado
            nuevo_estado = discretizar(nuevo_estado_continuo)

            # Actualización Q-learning (si se llega a la meta, no hay futuro que sumar)
            if terminado:
                objetivo = recompensa
            else:
                objetivo = recompensa + factor_descuento * np.max(q_table[nuevo_estado])
            q_table[estado + (accion,)] += tasa_aprendizaje * (objetivo - q_table[estado + (accion,)])

            estado = nuevo_estado
            recompensa_total += recompensa

        if terminado:
            exitos += 1
        epsilon = max(epsilon_min, epsilon - decaimiento_epsilon)
        listado_recompensas.append(recompensa_total)

        # Mostrar progreso cada 500 episodios
        if (episodio + 1) % 500 == 0:
            media = np.mean(listado_recompensas[-100:])
            print(f"Episodio {episodio + 1:>5} | Recompensa media (últimos 100): {media:7.1f} | "
                  f"Éxitos acumulados: {exitos} | epsilon: {epsilon:.2f}")
    media_movil = np.convolve(listado_recompensas, np.ones(100) / 100, mode='valid')

    plt.figure(figsize=(10, 4))
    plt.plot(listado_recompensas, alpha=0.3, label='Recompensa por episodio')
    plt.plot(range(99, episodios), media_movil, label='Media móvil (100 episodios)')
    plt.xlabel('Episodio')
    plt.ylabel('Recompensa total')
    plt.title('Curva de aprendizaje')
    plt.legend()
    plt.show()
    env.close()

import time

for N_BINS in N_BINS_vector:

  tic = time.time()
  entrenar(N_BINS)
  tac = time.time()
  tiempo_transcurrido = tac - tic
  print(f"El proceso tardó: {tiempo_transcurrido:.4f} segundos")
```

```text
Episodio   500 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.84
Episodio  1000 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.68
Episodio  1500 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.53
Episodio  2000 | Recompensa media (últimos 100):  -199.5 | Éxitos acumulados: 2 | epsilon: 0.37
Episodio  2500 | Recompensa media (últimos 100):  -197.7 | Éxitos acumulados: 21 | epsilon: 0.21
Episodio  3000 | Recompensa media (últimos 100):  -199.5 | Éxitos acumulados: 149 | epsilon: 0.05
Episodio  3500 | Recompensa media (últimos 100):  -186.9 | Éxitos acumulados: 360 | epsilon: 0.05
Episodio  4000 | Recompensa media (últimos 100):  -181.2 | Éxitos acumulados: 596 | epsilon: 0.05
Episodio  4500 | Recompensa media (últimos 100):  -168.2 | Éxitos acumulados: 966 | epsilon: 0.05
Episodio  5000 | Recompensa media (últimos 100):  -178.9 | Éxitos acumulados: 1255 | epsilon: 0.05
```

![Salida de la celda 20](entradas/aprendizaje-reforzado/notebook/celda20-1.png)

```text
El proceso tardó: 66.0334 segundos
Episodio   500 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.84
Episodio  1000 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.68
Episodio  1500 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.53
Episodio  2000 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 1 | epsilon: 0.37
Episodio  2500 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 5 | epsilon: 0.21
Episodio  3000 | Recompensa media (últimos 100):  -198.3 | Éxitos acumulados: 84 | epsilon: 0.05
Episodio  3500 | Recompensa media (últimos 100):  -197.3 | Éxitos acumulados: 188 | epsilon: 0.05
Episodio  4000 | Recompensa media (últimos 100):  -192.2 | Éxitos acumulados: 375 | epsilon: 0.05
Episodio  4500 | Recompensa media (últimos 100):  -187.1 | Éxitos acumulados: 501 | epsilon: 0.05
Episodio  5000 | Recompensa media (últimos 100):  -178.8 | Éxitos acumulados: 754 | epsilon: 0.05
```

![Salida de la celda 20](entradas/aprendizaje-reforzado/notebook/celda20-2.png)

```text
El proceso tardó: 66.2124 segundos
Episodio   500 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.84
Episodio  1000 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.68
Episodio  1500 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.53
Episodio  2000 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.37
Episodio  2500 | Recompensa media (últimos 100):  -200.0 | Éxitos acumulados: 0 | epsilon: 0.21
Episodio  3000 | Recompensa media (últimos 100):  -199.9 | Éxitos acumulados: 1 | epsilon: 0.05
Episodio  3500 | Recompensa media (últimos 100):  -199.7 | Éxitos acumulados: 4 | epsilon: 0.05
Episodio  4000 | Recompensa media (últimos 100):  -199.7 | Éxitos acumulados: 16 | epsilon: 0.05
Episodio  4500 | Recompensa media (últimos 100):  -198.9 | Éxitos acumulados: 44 | epsilon: 0.05
Episodio  5000 | Recompensa media (últimos 100):  -198.8 | Éxitos acumulados: 84 | epsilon: 0.05
```

![Salida de la celda 20](entradas/aprendizaje-reforzado/notebook/celda20-3.png)

```text
El proceso tardó: 65.1559 segundos
```

#### Análisis de la estrategia en el Heatmap

Si te fijas en los colores del gráfico, podrás apreciar regiones bien definidas (la política del agente). Una estrategia coherente en *MountainCar* consiste en **ganar impulso**: el agente aprende que debe acelerar hacia la izquierda (color asociado al 0) cuando se mueve hacia la izquierda para subir más por esa ladera, y luego acelerar hacia la derecha (color del 2) cuando cae hacia la derecha para finalmente alcanzar la bandera.

```python
import matplotlib.pyplot as plt
import numpy as np

# La Q-table tiene dimensiones (N_BINS, N_BINS, 3 acciones)
# Con argmax(axis=2) obtenemos la acción con el mayor valor Q para cada estado discreto
politica_optima = np.argmax(q_table, axis=2)

plt.figure(figsize=(8, 6))
# Usamos origin='lower' para que el índice (0,0) quede en la esquina inferior izquierda
im = plt.imshow(politica_optima, cmap='viridis', origin='lower', aspect='auto')

# Configuramos la leyenda (barra de color) con las acciones correspondientes
cbar = plt.colorbar(im, ticks=[0, 1, 2])
cbar.ax.set_yticklabels(['0: Acelerar a la Izquierda', '1: No acelerar', '2: Acelerar a la Derecha'])

plt.title('Heatmap de la Política Óptima (MountainCar)', fontsize=14)
plt.xlabel('Velocidad (discretizada)', fontsize=12)
plt.ylabel('Posición (discretizada)', fontsize=12)

plt.show()
```

![Salida de la celda 22](entradas/aprendizaje-reforzado/notebook/celda22-1.png)

```python
# Crear el entorno CartPole-v1
env = gym.make('CartPole-v1')

# CartPole tiene 4 variables de estado:
# 1. Posición del carro
# 2. Velocidad del carro
# 3. Ángulo del poste
# 4. Velocidad angular del poste

# Definir el número de bins para cada variable (usamos un valor bajo para que la Q-table no crezca demasiado)
N_BINS = 10

# Para discretizar necesitamos establecer unos límites (bounds), ya que las velocidades van de -Inf a +Inf
bounds = [
    [-4.8, 4.8],            # Límite real de posición
    [-3.0, 3.0],            # Límite arbitrario para velocidad (cubrimos lo normal)
    [-0.418, 0.418],        # Límite real del ángulo
    [-10.0, 10.0]           # Límite arbitrario para vel. angular
]

def discretizar_cartpole(estado):
    indices = []
    for i in range(4):
        min_val, max_val = bounds[i]
        # Recortamos el valor para que no se pase de nuestros límites
        val = np.clip(estado[i], min_val, max_val)
        proporcion = (val - min_val) / (max_val - min_val)
        indice = np.clip(int(proporcion * N_BINS[i]), 0, N_BINS[i] - 1)
        indices.append(indice)
    return tuple(indices)

rng = np.random.default_rng(42)
# Q-table ahora es de 5 dimensiones: 4 del estado + 1 de las acciones (izquierda/derecha)
q_table = rng.uniform(low=-0.1, high=0.1, size=(N_BINS, N_BINS, N_BINS, N_BINS, env.action_space.n))

# Hiperparámetros ajustados para CartPole
tasa_aprendizaje = 0.1
factor_descuento = 0.99
episodios = 2000
epsilon = 1.0
epsilon_min = 0.05
decaimiento_epsilon = (epsilon - epsilon_min) / (episodios * 0.8)

listado_recompensas = []

for episodio in range(episodios):
    estado_continuo, _ = env.reset()
    estado = discretizar_cartpole(estado_continuo)
    final = False
    recompensa_total = 0

    while not final:
        # Epsilon-greedy
        if rng.random() < epsilon:
            accion = env.action_space.sample()
        else:
            accion = int(np.argmax(q_table[estado]))

        nuevo_estado_continuo, recompensa, terminado, truncado, _ = env.step(accion)
        final = terminado or truncado
        nuevo_estado = discretizar_cartpole(nuevo_estado_continuo)

        if terminado and recompensa_total < 499:
            # Penalizar fuertemente si el palo se cae antes de tiempo
            objetivo = -100
        else:
            objetivo = recompensa + factor_descuento * np.max(q_table[nuevo_estado])

        q_table[estado + (accion,)] += tasa_aprendizaje * (objetivo - q_table[estado + (accion,)])

        estado = nuevo_estado
        recompensa_total += recompensa

    epsilon = max(epsilon_min, epsilon - decaimiento_epsilon)
    listado_recompensas.append(recompensa_total)

    if (episodio + 1) % 200 == 0:
        media = np.mean(listado_recompensas[-100:])
        print(f"Episodio {episodio + 1:>5} | Recompensa media (últimos 100): {media:7.1f} | epsilon: {epsilon:.2f}")

env.close()

# Gráfica
plt.figure(figsize=(10, 4))
plt.plot(listado_recompensas, alpha=0.3, label='Recompensa por episodio')
media_movil = np.convolve(listado_recompensas, np.ones(50) / 50, mode='valid')
plt.plot(range(49, episodios), media_movil, label='Media móvil (50 episodios)')
plt.xlabel('Episodio')
plt.ylabel('Recompensa total')
plt.title('Curva de aprendizaje (CartPole)')
plt.legend()
plt.show()
```

```text
Episodio   200 | Recompensa media (últimos 100):    25.3 | epsilon: 0.88
Episodio   400 | Recompensa media (últimos 100):    32.3 | epsilon: 0.76
Episodio   600 | Recompensa media (últimos 100):    50.9 | epsilon: 0.64
Episodio   800 | Recompensa media (últimos 100):    60.0 | epsilon: 0.53
```

```text
Episodio  1000 | Recompensa media (últimos 100):    79.9 | epsilon: 0.41
Episodio  1200 | Recompensa media (últimos 100):   130.8 | epsilon: 0.29
Episodio  1400 | Recompensa media (últimos 100):   138.3 | epsilon: 0.17
Episodio  1600 | Recompensa media (últimos 100):   213.3 | epsilon: 0.05
Episodio  1800 | Recompensa media (últimos 100):   263.0 | epsilon: 0.05
Episodio  2000 | Recompensa media (últimos 100):   176.4 | epsilon: 0.05
```

![Salida de la celda 23](entradas/aprendizaje-reforzado/notebook/celda23-1.png)

```python
from matplotlib import animation
from IPython.display import HTML

# Entorno nuevo que devuelve imágenes
env = gym.make('CartPole-v1', render_mode='rgb_array')
estado_continuo, _ = env.reset()
estado = discretizar_cartpole(estado_continuo)
fotogramas = [env.render()]
final = False
recompensa_total = 0

# El agente juega sin explorar: siempre la mejor acción de la Q-table
while not final:
    accion = int(np.argmax(q_table[estado]))
    estado_continuo, recompensa, terminado, truncado, _ = env.step(accion)
    estado = discretizar_cartpole(estado_continuo)
    fotogramas.append(env.render())
    recompensa_total += recompensa
    final = terminado or truncado

env.close()

if truncado:
    print("¡Ha aguantado el máximo de 500 pasos!")
else:
    print(f"El poste se ha caído en el paso {int(recompensa_total)}")

# Crear la animación
fig, ax = plt.subplots(figsize=(6, 4))
ax.axis('off')
imagen = ax.imshow(fotogramas[0])

def actualizar(i):
    imagen.set_data(fotogramas[i])
    ax.set_title(f'Paso {i}')
    return [imagen]

anim = animation.FuncAnimation(fig, actualizar, frames=len(fotogramas), interval=20)
plt.close()
HTML(anim.to_jshtml())
```

```text
El poste se ha caído en el paso 270
```

<div data-modulo="entradas/aprendizaje-reforzado/cartpole.js"></div>

*Salida reproducida en el navegador: la misma física de `CartPole-v1` y el mismo Q-Learning de la celda anterior (10 bins por variable, α = 0,1, γ = 0,99, −100 al caer), entrenado al abrir la página; cada entrenamiento sale distinto. Las marcas de la vía son las fronteras de los bins de posición. La animación original está en [Colab](https://colab.research.google.com/drive/1PsupPpWLHuktMFIERlE_doQg91EYleOt).*

#### Diferencias principales con CartPole-v1

* **Discretización**: CartPole tiene **4 variables continuas** frente a las 2 de MountainCar. Además, las velocidades (angular y lineal) no tienen límites cerrados (llegan a `inf` / `-inf`), por lo que debemos establecer límites arbitrarios manuales usando `np.clip` para evitar errores y lograr discretizar. Debido a esto, el número de estados totales de la `Q-Table` es gigante (`N_BINS^4`), lo cual puede llevar a problemas de memoria o convergencia lenta si ponemos demasiados *bins*.
* **Recompensas**: En `MountainCar`, el agente recibe una penalización (`-1`) por cada paso, motivándole a terminar lo más rápido posible. En `CartPole`, el agente recibe `+1` por cada paso que mantenga el palo en equilibrio, por lo que su objetivo cambia: **quiere sobrevivir el máximo tiempo posible** (el episodio se trunca normalmente a los 500 pasos).
* **Estabilidad del entrenamiento**: Para un enfoque de Q-Learning puramente tabular, **CartPole es muy inestable**. Al ser el espacio de estados tan grande en 4 dimensiones, el agente apenas visita los mismos estados suficientes veces para actualizar la tabla (el problema de la dimensionalidad). Esta es la razón de que se usen Redes Neuronales (*Deep Q-Learning*) para entornos más allá de 2D.

```python
np.save('q_table_cartpole.npy', q_table)
print("Q-table guardada con forma:", q_table.shape)
```

```text
Q-table guardada con forma: (10, 10, 10, 10, 2)
```

```python
import gymnasium as gym
import numpy as np

# Misma discretización que en el entrenamiento
N_BINS = [10, 10, 10, 10]
bounds = [[-4.8, 4.8], [-3.0, 3.0], [-0.418, 0.418], [-10.0, 10.0]]

def discretizar_cartpole(estado):
    indices = []
    for i in range(4):
        min_val, max_val = bounds[i]
        val = np.clip(estado[i], min_val, max_val)
        proporcion = (val - min_val) / (max_val - min_val)
        indices.append(np.clip(int(proporcion * N_BINS[i]), 0, N_BINS[i] - 1))
    return tuple(indices)

# Cargar la Q-table
q_cargada = np.load('q_table_cartpole.npy')
print("Q-table cargada con forma:", q_cargada.shape)

# Jugar con la tabla cargada: sin exploración y sin actualizar la tabla
def evaluar(q, n_episodios=100):
    env = gym.make('CartPole-v1')
    recompensas = []
    for i in range(n_episodios):
        estado_continuo, _ = env.reset(seed=i)   # semilla fija para poder comparar
        estado = discretizar_cartpole(estado_continuo)
        final = False
        recompensa_total = 0
        while not final:
            accion = int(np.argmax(q[estado]))
            estado_continuo, recompensa, terminado, truncado, _ = env.step(accion)
            estado = discretizar_cartpole(estado_continuo)
            recompensa_total += recompensa
            final = terminado or truncado
        recompensas.append(recompensa_total)
    env.close()
    return recompensas

recompensas_cargada = evaluar(q_cargada)
print(f"Recompensa media con la tabla cargada: {np.mean(recompensas_cargada):.1f}")
```

```text
Q-table cargada con forma: (10, 10, 10, 10, 2)
Recompensa media con la tabla cargada: 215.5
```

### 2.2 Hunt the Wumpus

```python
import random

# Configuración del mapa
SIZE = 4
NUM_PITS = 2

# Direcciones disponibles
DIRECTIONS = {
    'n': (-1, 0),
    's': (1, 0),
    'e': (0, 1),
    'w': (0, -1)
}

def crear_mapa():
    mapa = [['' for _ in range(SIZE)] for _ in range(SIZE)]
    vacías = [(i, j) for i in range(SIZE) for j in range(SIZE)]

    jugador = random.choice(vacías)
    vacías.remove(jugador)

    wumpus = random.choice(vacías)
    vacías.remove(wumpus)

    pits = random.sample(vacías, NUM_PITS)

    return mapa, jugador, wumpus, pits

def adyacentes(pos):
    x, y = pos
    posibles = [(x + dx, y + dy) for dx, dy in DIRECTIONS.values()]
    return [(i, j) for i, j in posibles if 0 <= i < SIZE and 0 <= j < SIZE]

def mostrar_pista(pos, wumpus, pits):
    pistas = []
    vecinos = adyacentes(pos)

    if wumpus in vecinos:
        pistas.append("Sientes un hedor...")
    if any(p in vecinos for p in pits):
        pistas.append("Sientes una brisa...")

    for pista in pistas:
        print(pista)

def mover(pos, dir):
    if dir not in DIRECTIONS:
        print("Dirección inválida.")
        return pos
    dx, dy = DIRECTIONS[dir]
    nueva = (pos[0] + dx, pos[1] + dy)
    if 0 <= nueva[0] < SIZE and 0 <= nueva[1] < SIZE:
        return nueva
    else:
        print("No puedes ir por ahí.")
        return pos

def jugar():
    mapa, jugador, wumpus, pits = crear_mapa()
    flecha = True
    print("¡Bienvenido a Hunt the Wumpus!")
    print("Muévete con n/s/e/w. Usa 'disparar <dir>' para disparar tu flecha.")

    while True:
        print(f"\nEstás en la casilla {jugador}")
        mostrar_pista(jugador, wumpus, pits)

        comando = input("> ").strip().lower()
        if comando.startswith("disparar"):
            if not flecha:
                print("Ya has usado tu única flecha.")
                continue
            _, dir = comando.split()
            objetivo = mover(jugador, dir)
            flecha = False
            if objetivo == wumpus:
                print("¡Has matado al Wumpus! ¡Ganaste!")
            else:
                print("Fallaste. El Wumpus te oyó y te devoró. ¡Game Over!")
            break
        else:
            jugador = mover(jugador, comando)
            if jugador == wumpus:
                print("¡Te encontró el Wumpus! ¡Game Over!")
                break
            if jugador in pits:
                print("Caíste en un pozo sin fondo. ¡Game Over!")
                break

if __name__ == "__main__":
    jugar()
```

```text
¡Bienvenido a Hunt the Wumpus!
Muévete con n/s/e/w. Usa 'disparar <dir>' para disparar tu flecha.

Estás en la casilla (1, 1)
> n

Estás en la casilla (0, 1)
Sientes un hedor...
> disparar e
¡Has matado al Wumpus! ¡Ganaste!
```

## Ejercicio: Q-Learning sobre "Hunt the Wumpus"

```python
import random

class WumpusWorld:
    DIRECCIONES = {'n': (-1, 0), 's': (1, 0), 'e': (0, 1), 'w': (0, -1)}
    # Acción numérica -> (tipo, dirección)
    ACCIONES = [('mover', 'n'), ('mover', 's'), ('mover', 'e'), ('mover', 'w'),
                ('disparar', 'n'), ('disparar', 's'), ('disparar', 'e'), ('disparar', 'w')]

    def __init__(self, size=4, num_pits=2, max_pasos=100, semilla=None):
        self.size = size
        self.num_pits = num_pits
        self.max_pasos = max_pasos
        self.n_acciones = len(self.ACCIONES)
        self.inicio = (0, 0)

        # Metemos dentro del init el def crear mapa. Para que al incializar
        # la clase nos genere el mapa
        rng = random.Random(semilla)
        vacias = [(i, j) for i in range(size) for j in range(size)]
        vacias.remove(self.inicio)
        self.wumpus = rng.choice(vacias)
        vacias.remove(self.wumpus)
        self.pits = rng.sample(vacias, num_pits)

        # Reseteamos la posicion del jugador y los pasos
        self.reset()

    def reset(self):
        # Solo se reinicia lo que cambia durante un episodio
        self.jugador = self.inicio
        self.pasos = 0
        return self.jugador

    def adyacentes(self, pos):
        x, y = pos
        posibles = [(x + dx, y + dy) for dx, dy in self.DIRECCIONES.values()]
        return [(i, j) for i, j in posibles if 0 <= i < self.size and 0 <= j < self.size]

    def mover(self, pos, direccion):
        dx, dy = self.DIRECCIONES[direccion]
        nueva = (pos[0] + dx, pos[1] + dy)
        if 0 <= nueva[0] < self.size and 0 <= nueva[1] < self.size:
            return nueva
        return pos   # contra la pared: se queda donde está

    def pistas(self, pos=None):
        pos = pos or self.jugador
        vecinos = self.adyacentes(pos)
        return {'hedor': self.wumpus in vecinos,
                'brisa': any(p in vecinos for p in self.pits)}

    def step(self, accion):
        tipo, direccion = accion
        self.pasos += 1

        if tipo == 'disparar':
            objetivo = self.mover(self.jugador, direccion)
            if objetivo == self.wumpus:
                return self.jugador, 100, True, False    # ¡Wumpus muerto!
            return self.jugador, -100, True, False       # fallo: te devora

        self.jugador = self.mover(self.jugador, direccion)
        if self.jugador == self.wumpus or self.jugador in self.pits:
            return self.jugador, -100, True, False       # muerto

        truncado = self.pasos >= self.max_pasos
        return self.jugador, -1, False, truncado         # paso normal

    def render(self):
        for i in range(self.size):
            fila = ''
            for j in range(self.size):
                if (i, j) == self.jugador: fila += ' J '
                elif (i, j) == self.wumpus: fila += ' W '
                elif (i, j) in self.pits: fila += ' P '
                else: fila += ' . '
            print(fila)
```

Lanzamos el entorno e inicializamos la q-table

```python
env = WumpusWorld()
```

```python
# Como la clase tiene lso atributos necesarios para lanzar la q-table....
actions = env.ACCIONES
size = env.size


q_table = {}

for i in range(size):
    for j in range(size):
        q_table[(i, j)] = {a: 0.0 for a in actions}
```

```python
alpha = 0.1     # tasa de aprendizaje
gamma = 0.9     # factor de descuento
epsilon = 0.2   # probabilidad de explorar


def choose_action(state):
    if random.random() < epsilon:
        return random.choice(actions)
    else:
        return max(q_table[state], key=q_table[state].get)

for episode in range(episodios):
    state = env.reset()
    done = False

    while not done:
        action = choose_action(state)
        next_state, reward, terminado, truncado = env.step(action)
        done = terminado or truncado

        # Si el episodio ha terminado, no hay futuro que sumar
        if terminado:
            objetivo = reward
        else:
            objetivo = reward + gamma * max(q_table[next_state].values())

        q_table[state][action] += alpha * (objetivo - q_table[state][action])
        state = next_state

    epsilon = max(epsilon_min, epsilon - decaimiento_epsilon)
```
