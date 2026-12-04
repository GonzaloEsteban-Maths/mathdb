<!-- etiquetas: machine learning, deep learning, redes neuronales, aprendizaje por refuerzo -->

# Aprendizaje reforzado

*Noviembre 2026 · Docencia + proyecto propio · [Carpeta en Drive](https://drive.google.com/drive/folders/1VxcTzS1owZ6JMjOOQPbnz4Nbi4a2fmGr)*

Del Q-Learning tabular a las Deep Q-Networks (DQN, Double DQN y Dueling DQN), puesto en práctica con un agente que aprende a jugar al **Tetris** y llega a una media de **66 líneas por partida**.

## Materiales

| Material | Qué es |
|---|---|
| [Teoría: Q-Learning, DQN, Double DQN y Dueling DQN](https://drive.google.com/file/d/1_Dr1oIP7upFbnrZb2zuRg3b6e5os_y7-/view) | Apuntes teóricos (PDF, 14 págs.) con ejemplos resueltos |
| [DQN PyTorch: Flappy Bird](https://drive.google.com/file/d/109KY-xpCUxV3ySAVMKl9m7z7OEGh8Nvr/view) | Guía de la práctica por vídeos y fases |
| [Aprendizaje Reforzado.ipynb](#aprendizaje-reforzado-notebook) | Notebook de clase: Q-Learning en GridWorld, MountainCar, CartPole y Hunt the Wumpus |
| [Reinforced Learning (PyTorch).ipynb](#aprendizaje-reforzado-pytorch) | Notebook con PyTorch: agentes de Conecta 4, de la heurística y la búsqueda en árbol a PPO |
| [Reinforced Learning (TensorFlow).ipynb](#aprendizaje-reforzado-tensorflow) | Notebook con TensorFlow: el mismo Conecta 4, con un agente Deep Q-learning en Keras |
| [Proyecto Tetris](https://drive.google.com/drive/folders/1BcIRRkJ2aLMovrpr4Rl1v44ztujWhU0C) | Código, [apuntes de desarrollo](https://drive.google.com/file/d/1V49suukjsOGfKg2vcxC19lUmcdKYEu4O/view) e [informe](https://drive.google.com/file/d/1P1lhV4j8Wq01LyfJmE-jnQluTMNKSmF4/view) |
| [GIFs de la clase](https://drive.google.com/drive/folders/1dI6HU6PW73Qt-NMhNxASs6pNO8flaCJQ) | Partidas de Ms. Pac-Man, Lunar Lander, SuperTuxKart, Demon Attack… |

## Ideas clave

**Q-Learning.** Una tabla guarda el valor $Q(s,a)$ de cada acción en cada estado y se corrige con cada transición observada:

$$Q(s,a) \leftarrow Q(s,a) + \alpha\big[r + \gamma \max_{a'} Q(s',a') - Q(s,a)\big]$$

La recompensa se propaga hacia atrás episodio a episodio (*bootstrapping*). La política ε-greedy equilibra explorar y explotar.

<div data-modulo="entradas/aprendizaje-reforzado/cartpole.js"></div>

*Q-Learning tabular en CartPole, entrenado en tu navegador al abrir la página, como en el [notebook de clase](#aprendizaje-reforzado-notebook): 10 bins por variable, α = 0,1, γ = 0,99. Cambia los episodios y reentrena para ver cómo mejora.*

**DQN.** Cuando hay demasiados estados para una tabla, una red neuronal $Q(s,a;\theta)$ la sustituye. Dos trucos la estabilizan:

- **Red objetivo** $\theta^-$: una copia congelada que calcula el objetivo $y = r + \gamma(1-d)\max_{a'} Q(s',a';\theta^-)$, para que no se mueva en cada paso.
- **Experience replay**: se entrena con lotes al azar de jugadas pasadas, no con la última.

![Red online y red objetivo de DQN: la online valora la acción elegida, la objetivo calcula el máximo futuro y solo la online recibe la retropropagación](entradas/aprendizaje-reforzado/dqn-redes.png)

*Un paso de entrenamiento con γ = 0,9: la red online da $q = 7$ para la acción jugada, la objetivo fija $y = 12$ y la pérdida solo se retropropaga por la online. De los apuntes de teoría.*

**Double DQN.** El `max` sobre estimaciones ruidosas sobreestima. La red online *elige* la acción y la target la *valora*:

$$y = r + \gamma(1-d)\,Q\big(s', \arg\max_{a'} Q(s',a';\theta);\ \theta^-\big)$$

**Dueling DQN.** Divide la red en dos ramas, el valor del estado $V(s)$ y la ventaja de cada acción $A(s,a)$, y las combina como $Q = V + A - \bar{A}$.

## Proyecto: agente DQN para Tetris

Sigue la práctica de Flappy Bird, aplicada al entorno [`tetris-gymnasium`](https://github.com/Max-We/Tetris-Gymnasium) con PyTorch.

| Agente | Qué decide en cada paso | Resultado |
|---|---|---|
| DQN básico | Una tecla (8 acciones) | No llega a completar líneas |
| DQN con acciones agrupadas | Dónde colocar la pieza (40 acciones) | **66 líneas por partida** de media |
| Double DQN, 2 capas, γ 0.99 | Igual que el anterior | En entrenamiento |

| Acciones agrupadas | Double DQN |
|:---:|:---:|
| ![Partida del agente con acciones agrupadas](entradas/aprendizaje-reforzado/partida_agrupado.gif) | ![Partida del agente Double DQN](entradas/aprendizaje-reforzado/partida_double.gif) |
| 59 líneas, 188 piezas | 35 líneas, 126 piezas |

*Partida mediana de 20, sin exploración (ε = 0).*

### Lo aprendido

- **Sin ejemplos no hay aprendizaje.** Pulsando teclas al azar se completan 0 líneas en 3000 partidas: el agente nunca ve una recompensa por línea y no puede aprender a buscarlas. Alargar la exploración no lo arregla.
- **Cambiar el espacio de acciones lo resolvió.** Al elegir directamente columna × giro (40 opciones), 1000 partidas al azar ya completan 18 líneas. La red valora el tablero resultante (*afterstate*): $Q(\text{opción}) = r + \gamma\,V(\text{tablero})$.
- **El salto llega cuando ε baja del todo**: las buenas decisiones se encadenan. Después hay una meseta de 40-48 líneas con los altibajos típicos de DQN. Mejor partida: 257 líneas.

![Recompensa media y ε del agente con acciones agrupadas](entradas/aprendizaje-reforzado/tetris_grouped1.png)

*Acciones agrupadas: 2 h 10 min en CPU, 1,18 M de piezas y 15.200 partidas.*

![Recompensa media y ε del agente Double DQN](entradas/aprendizaje-reforzado/tetris_double1.png)

*Double DQN: con las mismas piezas va algo por detrás (36 frente a 43 líneas a 670.000 piezas), algo esperable con γ 0.99.*
