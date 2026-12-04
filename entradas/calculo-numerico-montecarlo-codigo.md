# Código MATLAB: métodos de Montecarlo

*Código del [tema 5: Métodos de Montecarlo](#calculo-numerico-montecarlo) · [Carpeta en Drive](https://drive.google.com/drive/folders/138Np0T4yV8hMsQj-RhDL8wDnxgJ-E7O-)*

Los scripts del tema, ejecutados en MATLAB, con las gráficas que producen y lo que salió al comprobar los resultados con los valores exactos. Aparecieron varios fallos (los dardos, el detector de partículas, las llamadas de Poisson y algunos detalles de las distribuciones); están corregidos en Drive y en el código de esta página, y cada uno se explica en su sección.

`Ejercicios_hitandmiss.m` no dibuja nada y la figura de `KMC.m` no lleva leyenda, así que se añadieron dos scripts más, `figuras_hitandmiss.m` y `figura_kmc.m`. Sus figuras están marcadas como **añadidas** y su código va al final de cada sección.

## Hit and miss

| Problema | Resultado | Exacto |
|---|---|---|
| Casquete esférico, 2000 puntos | 0,961 | $\pi h^2(3r-h)/3 = 0{,}9048$ |
| Casquete esférico, media de 400 ejecuciones de 1000 puntos | 0,905 | 0,9048 |
| Dardos, media de una partida (código original) | **6,95** | 69,12 |
| Dardos, media de una partida (corregido) | 68,99 | 69,12 |
| Dardos, moda (original / corregido) | 0 / 60 | 60 |
| Triángulo, 10.000 puntos | 7,61 | 7,5 |

![Puntos dentro y fuera del casquete esférico e histograma de 400 estimaciones de su volumen, centrado en el valor exacto](entradas/calculo-numerico-montecarlo/casquete.png)

*Añadida. Casquete esférico: los puntos que caen dentro y la distribución de 400 estimaciones.*

![Dos histogramas de puntos por partida: con el código original casi todas las partidas tienen 0, 10 o 20 puntos; corregido, la media es 69](entradas/calculo-numerico-montecarlo/dardos.png)

*Añadida. Dardos, 10.000 partidas en histogramas de 20 bins, como pide el enunciado. Izquierda, lo que calcula el código original; derecha, sumando las 10 tiradas.*

**El fallo de los dardos.** `scores = zeros(N_dardos, 1)` estaba dentro del bucle de las tiradas, así que en cada tirada se borraban las anteriores, y `sum(scores)` acababa sumando solo el último dardo. Basta con sacar esa línea del bucle interior. La media teórica es $10\,(100\,p_A + 20\,p_B + 10\,p_C) = 69{,}1$, con $p_B = \pi(0{,}2^2 - 0{,}05^2) = 0{,}118$, la respuesta del apartado 1. Además, el enunciado pide 10.000 partidas y el código simulaba $10^5$. Las dos cosas están corregidas.

<img src="entradas/calculo-numerico-montecarlo/triangulo.png" alt="Puntos aleatorios en el rectángulo de 4 por 5, en azul los que caen dentro del triángulo de vértices (0,0), (3,0) y (4,5)" width="420">

*Añadida. Triángulo de vértices $(0,0)$, $(3,0)$ y $(4,5)$, de área 7,5.*


### Código

#### Ejercicios_hitandmiss.m

```matlab
%% Ejercicio 1
clear all;

r = 1;
h = 0.6;

N = 2000;

% Apartado 1

% Generamos puntos dentro de un cubo que contenga el area que queremos
% calcular

a = -1; % Donde empieza el intervalo

b  = 1; % donde termina

x = a + abs(b-a)*rand(N,1);

y = a + abs(b-a)*rand(N,1);

z = 0.4 + (0.6 *rand(N,1));


% Calculamos la distancia desde el origen para determinar si está dentro de la esfera
distances = sqrt(x.^2 + y.^2 + z.^2);
insideSphere = distances <= r; % esto es un vector de 0's y 1's, esto quiere decir 1 si esta dento 0 sino.

total_inside = sum(insideSphere);

% Calculamos el area del cubo

A_cubo = 2*2*0.6;

% Calculamos el volumen de la esfera usando la relación de Monte Carlo
volumen_gorro = (total_inside / N) * A_cubo;

disp(volumen_gorro)

% Apartado 2

runs = 400;
N = 1000;

for i =1:runs

    x = -1 + abs(b-a)*rand(N,1);

    y = -1 + abs(b-a)*rand(N,1);
    
    z = 0.4 + (h *rand(N,1));
    
    
    % Calculamos la distancia desde el origen para determinar si está dentro de la esfera
    distances = sqrt(x.^2 + y.^2 + z.^2);
    insideSphere = distances <= r; % esto es un vector de 0's y 1's, esto quiere decir 1 si esta dento 0 sino.
    
    total_inside = sum(insideSphere);
    
    % Calculamos la distancia desde el origen para determinar si está dentro de la esfera
    distances = sqrt(x.^2 + y.^2 + z.^2);
    insideSphere = distances <= r; % esto es un vector de 0's y 1's, esto quiere decir 1 si esta dento 0 sino.
    
    total_inside = sum(insideSphere);
    
    % Calculamos el area del cubo
    
    A_cubo = 2*2*0.6;
    
    % Calculamos el volumen de la esfera usando la relación de Monte Carlo
    vector_volumenes_gorro(i) = (total_inside / N) * A_cubo;

end

% Calcular el promedio del volumen estimado a partir de las simulaciones
volumen_promedio = mean(vector_volumenes_gorro);

disp(volumen_promedio)


%% Ejercicio 2

clear all;

N = 1e4; % 10.000 partidas, como pide el enunciado
N_dardos = 10;

% radios
A_r = 0.05;
B_r = 0.2;
C_r = 0.4;

% Puntuaciones
A_p = 100;
B_p = 20;
C_p = 10;




for j =1:N

    % Puntuaciones de las 10 tiradas de la partida (fuera del bucle de tiradas,
    % para que cada tirada no borre las anteriores)
    scores = zeros(N_dardos, 1);

    for i = 1:N_dardos
            
            x = -0.5 + rand(N_dardos,1); % entre -0.5 y 0.5
            y = -0.5 + rand(N_dardos,1);
            
            
            % Calcular la puntuación basada en la distancia al origen
            distances_scores = sqrt(x.^2 + y.^2);

        
            if distances_scores(i)<= A_r
                scores(i) = A_p;
        
            elseif distances_scores(i) > A_r && distances_scores(i) <= B_r
                scores(i) = B_p;
        
            elseif distances_scores(i) > B_r && distances_scores(i) <= C_r
                scores(i) = C_p;
            end
    
    end
    score_partida(j) = sum(scores);

end


media_puntuacion = mean(score_partida);
moda_puntuacion = mode(score_partida);

disp(media_puntuacion)
disp(moda_puntuacion)


%% Ejercicio 3

clear all;

N = 10000;

x = 4 * rand(N,1);

y = 5 *rand(N,1);


for i = 1:N

    cond1 = (y(i)<=5/4*x(i));

    cond2 = (y(i)>=5*x(i)-15);

    if cond1 == 1 && cond2 == 1

        inside(i) = 1;

    else
        inside(i) = 0;


    end
end

total_inside = sum(inside);

Area_cuadrado = 5 * 4;

A_triangulo = total_inside/N * Area_cuadrado;

disp(A_triangulo)
```

#### Añadido: figuras_hitandmiss.m

```matlab
% Figuras de los problemas de hit and miss (Ejercicios_hitandmiss.m no dibuja nada)

%% Casquete esférico: r = 1, h = 0.6
N = 2000; r = 1; h = 0.6;
x = -1 + 2*rand(N,1); y = -1 + 2*rand(N,1); z = (r-h) + h*rand(N,1);
dentro = x.^2 + y.^2 + z.^2 <= r^2;
V_exacto = pi*h^2*(3*r - h)/3;
V = zeros(400,1);
for i = 1:400
  x2 = -1 + 2*rand(1000,1); y2 = -1 + 2*rand(1000,1); z2 = (r-h) + h*rand(1000,1);
  V(i) = mean(x2.^2 + y2.^2 + z2.^2 <= r^2) * 2*2*h;
end
figure('Color', 'w', 'Position', [0 0 1100 460]);
subplot(1,2,1);
plot3(x(dentro), y(dentro), z(dentro), '.', 'Color', [0.1 0.45 0.8]); hold on;
plot3(x(~dentro), y(~dentro), z(~dentro), '.', 'Color', [0.8 0.8 0.8]);
axis equal; view(30, 25); grid on; xlabel('x'); ylabel('y'); zlabel('z');
title(sprintf('%d de %d puntos dentro', sum(dentro), N));
subplot(1,2,2);
histogram(V, 20, 'Normalization', 'pdf', 'FaceColor', [0.6 0.75 0.9]); hold on;
xline(V_exacto, 'r-', 'LineWidth', 2);
xlabel('Volumen estimado'); ylabel('Densidad'); grid on;
title(sprintf('400 ejecuciones: media %.3f (exacto %.3f)', mean(V), V_exacto));
fprintf('Casquete: exacto %.4f, media de 400 ejecuciones %.4f, desviacion %.4f\n', V_exacto, mean(V), std(V));

%% Dardos: 10 tiradas por partida, 10.000 partidas
N = 10000; tiradas = 10;
d = sqrt((rand(N, tiradas) - 0.5).^2 + (rand(N, tiradas) - 0.5).^2);
puntos = 100*(d <= 0.05) + 20*(d > 0.05 & d <= 0.2) + 10*(d > 0.2 & d <= 0.4);
partida = sum(puntos, 2);              % corregido: suma las 10 tiradas
solo_ultima = puntos(:, end);          % lo que calcula el código original
pB = pi*(0.2^2 - 0.05^2);
esperada = tiradas*(100*pi*0.05^2 + 20*pB + 10*pi*(0.4^2 - 0.2^2));
figure('Color', 'w', 'Position', [0 0 1100 460]);
subplot(1,2,1);
histogram(solo_ultima, 20, 'FaceColor', [0.85 0.6 0.6]);
xlabel('Puntos por partida'); ylabel('Partidas'); grid on;
title(sprintf('Código original: media %.1f', mean(solo_ultima)));
subplot(1,2,2);
histogram(partida, 20, 'FaceColor', [0.6 0.75 0.9]); hold on;
xline(esperada, 'r-', 'LineWidth', 2);
xlabel('Puntos por partida'); ylabel('Partidas'); grid on;
title(sprintf('Corregido: media %.1f (teórica %.1f)', mean(partida), esperada));
fprintf('Dardos: P(B) = %.4f, media corregida %.2f, teorica %.2f, moda %d, original %.2f\n', ...
  pB, mean(partida), esperada, mode(partida), mean(solo_ultima));

%% Triángulo: y <= 5x/4, y >= 5x - 15 dentro de [0,4] x [0,5]
N = 10000; x = 4*rand(N,1); y = 5*rand(N,1);
dentro = (y <= 5/4*x) & (y >= 5*x - 15);
figure('Color', 'w', 'Position', [0 0 560 600]);
plot(x(dentro), y(dentro), '.', 'Color', [0.1 0.45 0.8]); hold on;
plot(x(~dentro), y(~dentro), '.', 'Color', [0.8 0.8 0.8]);
plot([0 3 4 0], [0 0 5 0], 'k-', 'LineWidth', 1.5);
axis equal; axis([0 4 0 5]); xlabel('x'); ylabel('y');
title(sprintf('Triángulo: área estimada %.2f, exacta 7.5', mean(dentro)*20));
fprintf('Triangulo: %.3f\n', mean(dentro)*20);

%% Comprobaciones teóricas de Poisson (KMC_poisson.m)
lt = 2/7*30; k = 0:9;
fprintf('Poisson: lambda*T = %.4f, P(N>9) = %.4f, P(N>8) = %.4f\n', lt, ...
  1 - sum(lt.^k .* exp(-lt) ./ factorial(k)), 1 - sum(lt.^k(1:9) .* exp(-lt) ./ factorial(k(1:9))));
```

## Distribuciones

`Ejercicios.m` resuelve tres problemas del [enunciado](https://drive.google.com/file/d/1io4uMqBwoEkyDjo7Nchw0a9HiZ34-_7x/view): la regla del 68 % de la normal, el tiempo de vida del gato de Schrödinger (exponencial, $\lambda = 9 \times 10^{-5}$ s⁻¹) y el de una especie de pájaros con CDF de Gompertz, $F(x) = 1 - \exp[-k(e^{bx} - 1)]$ con $k = 0{,}2$ y $b = 1{,}2$.

| Pregunta | Exacto | Montecarlo |
|---|---|---|
| Normal: fracción en $[\mu - \sigma, \mu + \sigma]$, con $\mu = 0, \sigma = 1$ y con $\mu = 2, \sigma = 3$ | 0,6827 | 0,6884 y 0,6872 |
| Normal: $m$ para cubrir el 99,5 % | $m = 3$ (99,73 %) | 0,9981 con $m = 3$ |
| Gato: mediana | $\ln 2/\lambda = 7702$ s | |
| Gato: vida media | $1/\lambda = 11.111$ s | 11.085 s |
| Gato: muerto a los 1200 s / vivo a las 3600 s | 10,24 % / 72,33 % | 10,21 % / 72,49 % |
| Gato: queda vivo el 5 % | 33.286 s = 9,25 h | |
| Pájaros: vivos a los 2 años | 13,47 % | 13,49 % |
| Pájaros: mueren antes de 6 meses | 15,16 % | 15,04 % |
| Pájaros: moda, media y mediana | 1,34, 1,24 y 1,25 años | 1,3, 1,24 y 1,24 años |

| PDF | CDF |
|:---:|:---:|
| ![PDF exponencial del tiempo de vida del gato](entradas/calculo-numerico-montecarlo/exponencial-pdf.png) | ![CDF exponencial del tiempo de vida del gato](entradas/calculo-numerico-montecarlo/exponencial-cdf.png) |

*Tiempo de vida del gato, en segundos.*

![Histograma normalizado de 100.000 edades simuladas con la PDF teórica encima, y CDF empírica frente a la teórica](entradas/calculo-numerico-montecarlo/pajaros.png)

*Pájaros: 100.000 edades generadas con la transformada inversa $X = \ln[(k - \ln(1-U))/k]/b$, comparadas con la PDF y la CDF teóricas.*

La moda exacta es el máximo de la PDF, $x = \ln(1/k)/b = 1{,}34$; la simulada se lee sobre edades redondeadas a 0,1 años.

**Correcciones.**

- El segundo caso de la normal generaba `log(A + B*randn(N,1))`. El logaritmo ya no es normal y da números complejos para los valores negativos, así que el 0,69 que salía no demostraba nada. Ahora es `A + B*randn(N,1)`.
- El `fprintf` de los pájaros vivos tras 2 años tenía dos formatos y un solo valor, así que la línea salía cortada y pegada a la siguiente. Ahora recibe `p_vivo, p_vivo*100`.
- Las funciones simbólicas usan la exponencial como ejemplo, pero `Invertir_CDF.m` y `media_moda_mediana_teorica.m` le pasaban la PDF $\lambda e^{-\lambda x}$ donde esperaban la CDF. Ahora `Invertir_CDF.m` parte de $1 - e^{-\lambda x}$ y devuelve $-\ln(1-u)/\lambda$, y `media_moda_mediana_teorica.m` declara la función como PDF y da media $1/\lambda$, mediana $\ln 2/\lambda$ y moda 0. `Calcular_CDF.m` ya estaba bien: integra la PDF y da $1 - e^{-\lambda x}$.

### Código

#### Ejercicios.m

```matlab
%%%%%%%%%%%%%%%%
%% Ejercicio 1 %
%%%%%%%%%%%%%%%%
clear all;

% generamos los numeros aleatorios pero que siguen una normal

% caso 1 mu = 0 sigma = 1
N = 10000;
A = 0;
B = 1;
randomNumbers = A + B * randn(N, 1); % Generating 1000 random numbers

% aplicamos montecarlo para ver que el 68% esta entre [A-B, A+B]

inside = [A-B < randomNumbers & randomNumbers<A+B];

% Calculamos la proporción de números aleatorios dentro del intervalo
proportionInside = sum(inside) / length(randomNumbers);


% Mostramos la proporción calculada
disp(['Proporción de números dentro del intervalo: ', num2str(proportionInside)]);


% caso 1 mu = 2 sigma = 3
N = 10000;
A = 2;
B = 3;
randomNumbers = A + B * randn(N, 1); % normal de media A y desviación B (sin log)

% aplicamos montecarlo para ver que el 68% esta entre [A-B, A+B]

inside = [A-B < randomNumbers & randomNumbers<A+B];

% Calculamos la proporción de números aleatorios dentro del intervalo
proportionInside = sum(inside) / length(randomNumbers);


% Mostramos la proporción calculada
disp(['Proporción de números dentro del intervalo: ', num2str(proportionInside)]);



% Apartado 3
m = 1:10;

for i  = m


    % caso 1 mu = 0 sigma = 1
    N = 10000;
    A = 0;
    B = 1;
    randomNumbers = A + B * randn(N, 1); % Generating 1000 random numbers
    
    % aplicamos montecarlo para ver que el 68% esta entre [A-B, A+B]
    
    inside = [A- m * B < randomNumbers & randomNumbers<A+m*B];
    
    % Calculamos la proporción de números aleatorios dentro del intervalo
    proportionInside = sum(inside) / length(randomNumbers);



end


disp (m)
disp(proportionInside)

%%%%%%%%%%%%%%%%
%% Ejercicio 2 %
%%%%%%%%%%%%%%%%

% DATOS DEL PROBLEMA
lambda = 9.0e-5;

%% apartado 1
% Despejamos t de CDF(t) = 0.5:
t_analitico = -log(0.5) / lambda;

fprintf('El tiempo exacto es: %.2f segundos\n', t_analitico);


%% apartado 2

% --- ENFOQUE 1: Analítico ("A mano") ---
% La media de una exp es simplemente 1/lambda
media_teorica = 1 / lambda;

fprintf('1. Cálculo Teórico (1/lambda):\n');
fprintf('%.2f segundos\n', media_teorica)


% --- ENFOQUE 2: Integración Numérica (Definición de Esperanza) ---
% E[t] = Integral(t * pdf(t) * dt) de 0 a infinito
dt = 1;          % Paso de 1 segundo
t_max = 200000;  % Límite superior "grande" (infinito práctico)
t = 0:dt:t_max;  % Vector de tiempo

pdf = lambda * exp(-lambda * t); % Calculamos la PDF
% Hacemos la suma (Aprox de la integral): Suma(t * probabilidad * ancho)
media_numerica = sum(t .* pdf * dt);

fprintf('2. Integración Numérica (Sumatoria):\n');
fprintf('   %.2f segundos\n\n', media_numerica);


% --- ENFOQUE 3: Simulación Montecarlo ---
% Vamos a simular la vida de N gatos y sacar el promedio
N = 100000; % Número de simulaciones

% Generamos N números aleatorios uniformes (0 a 1)
u = rand(1, N);

% Usamos la Transformada Inversa (que vimos antes) para convertir
% esos aleatorios en tiempos exponenciales: t = -ln(u) / lambda
tiempos_simulados = -log(u) / lambda;

% Calculamos el promedio de esos datos simulados
media_montecarlo = mean(tiempos_simulados);

fprintf('3. Montecarlo (Promedio de %d simulaciones):\n', N);
fprintf('   %.2f segundos\n', media_montecarlo);

%% apartado 3
t1 = 1200;       % 1200 segundos
t2 = 3600;       % 1 hora

% --- MÉTODO 1: Cálculo Exacto (Fórmulas) ---

% 1. Probabilidad de haber muerto a los 1200s (CDF)
% Formula: 1 - exp(-lambda * t)
prob_muerto_1200 = 1 - exp(-lambda * t1);

% 2. Probabilidad de seguir vivo a los 3600s (Survival Function)
% Formula: exp(-lambda * t)
prob_vivo_3600 = exp(-lambda * t2);

fprintf('--- RESULTADOS TEÓRICOS ---\n');
fprintf('Probabilidad de estar MUERTO a los 1200s: %.4f (%.2f%%)\n', ...
    prob_muerto_1200, prob_muerto_1200*100);
fprintf('Probabilidad de estar VIVO a los 3600s:   %.4f (%.2f%%)\n', ...
    prob_vivo_3600, prob_vivo_3600*100);


% --- MÉTODO 2: Simulación Montecarlo (Validación Numérica) ---
fprintf('\n--- VALIDACIÓN MONTECARLO (Simulando gatos...) ---\n');

N = 100000; % Simulamos 100 mil experimentos
u = rand(1, N); 
tiempos_gatos = -log(u) / lambda; % Generamos tiempos de vida aleatorios

% Caso 1: Contamos cuántos gatos tienen un tiempo de vida <= 1200
gatos_muertos = sum(tiempos_gatos <= 1200);
prob_simulada_muerto = gatos_muertos / N;

% Caso 2: Contamos cuántos gatos tienen un tiempo de vida > 3600
gatos_vivos = sum(tiempos_gatos > 3600);
prob_simulada_vivo = gatos_vivos / N;

fprintf('Simulación: %.2f%% de los gatos murieron antes de 1200s.\n', prob_simulada_muerto*100);
fprintf('Simulación: %.2f%% de los gatos sobrevivieron más de 1h.\n', prob_simulada_vivo*100);


%% apartado 4
% Despejamos t de la ecuación: exp(-lambda * t) = 0.05
t_limite_teorico = -log(0.05) / lambda;

fprintf('El tiempo para que solo quede el 5%% vivo es: %.2f s\n', t_limite_teorico);
fprintf('En horas: %.2f horas\n', t_limite_teorico/3600);

%% Apartado 5
t = 0:100:60000; % Definimos un rango de tiempo suficiente (60,000s)

% Calculamos las funciones
pdf = lambda * exp(-lambda * t);
cdf = 1 - exp(-lambda * t);

figure(1); % Abre una ventana nueva

plot(t, pdf, 'b', 'LineWidth', 2);
title('PDF: Densidad de Probabilidad (\lambda e^{-\lambda t})');

grid on;

figure(2);
plot(t, cdf, 'r', 'LineWidth', 2);
title('CDF: Probabilidad Acumulada (1 - e^{-\lambda t})');

grid on;

%%%%%%%%%%%%%%%%
%% Ejercicio 4 % (De la hoja que os he pasado)
%%%%%%%%%%%%%%%%
clear all;
%% apartado 1
% Definir parámetros
k = 0.2;
b = 1.2;
N = 1e5; 

% Generar números uniformes (0 a 1)
U = rand(N, 1);

% Aplicar la fórmula de la Inversa
% X será la edad simulada de cada uno de los 100,000 pájaros
X_birds = log((k - log(1 - U))/k)/b;

%% apartado 2

% --- APARTADO 2: Visualización (Histograma y CDF) ---

figure('Color', 'w'); % Ventana nueva con fondo blanco

% --- 1. Histograma Normalizado ---
subplot(2, 1, 1);
% 'Normalization', 'pdf' es clave para que el eje Y sea densidad y no conteo
histogram(X_birds, 100, 'Normalization', 'pdf', 'FaceColor', [0.7 0.7 0.9]);
hold on;

% (Opcional) Superponemos la Curva Teórica para validar
x_vals = linspace(min(X_birds), max(X_birds), 1000);
pdf_teorica = k * b * exp(b * x_vals) .* exp(-k * (exp(b * x_vals) - 1));
plot(x_vals, pdf_teorica, 'r', 'LineWidth', 2);

title('Histograma Normalizado de la Muestra (100 bins)');
xlabel('Edad (años)');
ylabel('Densidad de Probabilidad');
legend('Simulación (Histograma)', 'Teórica (PDF)');
grid on;


% --- 2. CDF Empírica vs Teórica ---
subplot(2, 1, 2);

% Ploteamos la CDF de los datos generados (Empírica)
histogram(X_birds, 100, 'Normalization', 'cdf', 'FaceColor', [0.7 0.7 0.9]);
hold on;

% Superponemos la CDF Teórica (Fórmula original)
cdf_teorica = 1 - exp(-k * (exp(b * x_vals) - 1));
plot(x_vals, cdf_teorica, 'r--', 'LineWidth', 2);

title('Comparación de la CDF');
xlabel('Edad (años)');
ylabel('Probabilidad Acumulada');
legend('Simulación (Empírica)', 'Teórica (Fórmula)');
grid on;

%% apartado 3
% --- APARTADO 3: Respuestas Numéricas ---

% Definimos las funciones matemáticas como "anonimas" para facilitar el uso
% PDF (derivada de la CDF)
pdf_fun = @(x) k * b * exp(b*x) .* exp(-k * (exp(b*x) - 1));
% CDF (dada en el enunciado)
cdf_fun = @(x) 1 - exp(-k * (exp(b*x) - 1));

fprintf('\n--- RESPUESTAS A LAS PREGUNTAS ---\n');

% (a) ¿A qué edad está el pico de la PDF? (Moda)

tiempos_vida_redondeado = round(X_birds,1);
moda = mode(tiempos_vida_redondeado);

fprintf("El tiempo de vida moda es %f \n",moda)


% (b) Fracción de pájaros vivos después de 2 años
% P(X > 2) = 1 - CDF(2)
fraccion_vivos = 1 - cdf_fun(2);
fprintf('(b) Fracción viva tras 2 años: %.4f (%.2f%%)\n', ...
    fraccion_vivos, fraccion_vivos*100);

% empirico
vivos = sum(X_birds>2);
p_vivo =vivos/N;
fprintf('(b) Fracción viva tras 2 años empirico: %.4f (%.2f%%)\n', p_vivo, p_vivo*100)

% (c) Esperanza de vida (Media) y Mediana
% Media: Usamos los datos pero podemos usar la integral tambien
media_simulada = mean(X_birds);
% Mediana: Usamos tus datos simulado
mediana_simulada = median(X_birds);

fprintf('(c) Esperanza de vida (Media): %.2f años.\n', media_simulada);
fprintf('    Mediana de vida: %.2f años.\n', mediana_simulada);

% (d) Probabilidad de morir antes de los 6 meses
% OJO: 6 meses = 0.5 años. Calculamos CDF(0.5)
prob_muerte_6meses = cdf_fun(0.5);
fprintf('(d) Probabilidad de muerte antes de 6 meses (0.5 años): %.4f (%.2f%%)\n',prob_muerte_6meses, prob_muerte_6meses*100);


muerto = sum(X_birds<0.5);
prob_muerto_6meses = muerto/N;
fprintf('(d) Probabilidad de muerte antes de 6 meses empirico: %.4f (%.2f%%)\n', prob_muerto_6meses, prob_muerto_6meses*100);

%% apartado 4
% Para que el tiempo de vida de la especie fuese una normal deberia 
% tener media = moda = mediana, en este caso esto no se cumple,
% por lo tanto no sigue una normal.
% 
% Si me preguntan por la distribucion de la media, en este caso sí sigue una
% normal por el teorema central del límite, recordadlo
```

#### Calcular_CDF.m

```matlab
% 1. Definir variables simbólicas
syms lambda x

% Asumimos que sigma es positivo para que la integral converja
assume(lambda > 0); 

% 2. Definimos una PDF que exista desde -inf (Ej: Normal)
% Usamos mu=0 y sigma=1 para simplificar, o déjalas como variables
pdf_sym = lambda * exp(-lambda * x);

% 3. Calcular la CDF integrando desde lim_inf hasta x
lim_inf = 0; % Definir el límite inferior de integración
cdf_sym = int(pdf_sym, lim_inf, x);

% 4. Mostrar el resultado
disp('La CDF calculada es:');
pretty(cdf_sym)
```

#### Invertir_CDF.m

```matlab
% 1. Limpieza y definición de variables simbólicas
clear; clc;
syms lambda x 
% 'u' representará la probabilidad acumulada (entre 0 y 1)
% 'lambda' es el parámetro de la distribución

assume(lambda > 0); % Asumimos lambda positivo
assume(x >= 0);     % El dominio de la exponencial es x >= 0

% 2.Definimos cdf (la de la exponencial; lambda*exp(-lambda*x) es su PDF)
cdf_sym = 1 - exp(-lambda * x);

disp('La CDF original');
disp(cdf_sym)

% 3. Calcular la CDF Inversa usando finverse
% finverse(funcion, variable_original)
syms u
inv_cdf_raw = finverse(cdf_sym, x);

% 4. Cambio de variable estético
% Matlab devuelve la inversa en términos de 'x'. 
% Para que tenga sentido matemático (F^-1(u)), sustituimos x por u.
inv_cdf_final = subs(inv_cdf_raw, x, u);

disp('La CDF Inversa');

disp(inv_cdf_final)
```

#### media_moda_mediana_teorica.m

```matlab
clear; clc;


% ==========================================
% 1. CONFIGURACIÓN
% ==========================================

% Variables simbólicas
syms x lambda real

% Tu función (Ejemplo Exponencial)
funcion_input = lambda * exp(-lambda * x); 
tipo_input = 'pdf'; %decir si es cdf o pdf (lambda*exp(-lambda*x) es la PDF)
dominio = [0, Inf]; % de las x's

% Le decimos a Matlab que lambda es positivo y x es tiempo positivo
assume(lambda > 0);
assume(x >= 0);

% ==========================================
% 2. CÁLCULOS SIMBÓLICOS
% ==========================================

% A. Obtener PDF y CDF
if strcmpi(tipo_input, 'cdf')
    cdf = funcion_input;
    pdf = diff(cdf, x);
else
    pdf = funcion_input;
    cdf = int(pdf, x, dominio(1), x);
end

% Simplificamos tras integrar
pdf = simplify(pdf);
cdf = simplify(cdf);

fprintf('--- FUNCIONES ---\n');
fprintf('PDF: %s\n', char(pdf));
fprintf('CDF: %s\n\n', char(cdf));

% --- B. MEDIA (ESPERANZA) ---
% Matlab ahora sabrá resolver el límite porque sabe que lambda > 0
media = int(x * pdf, x, dominio(1), dominio(2));
fprintf('1. ESPERANZA (MEDIA): \n');
pretty(media)

% --- C. MEDIANA ---
% Buscamos CDF = 1/2
mediana = solve(cdf == 1/2, x);
fprintf('\n2. MEDIANA (50%%): \n');
pretty(mediana)

% --- D. MODA ---
d_pdf = diff(pdf, x);
candidatos = solve(d_pdf == 0, x);
% Añadimos el borde izquierdo como candidato (común en exponenciales)
candidatos = [candidatos; dominio(1)];

fprintf('\n3. MODA (Candidatos): \n');
pretty(candidatos)
```

## Detector de partículas

`Ejercicio_particulas.m` es un borrador del problema 1 de la página 4 del enunciado. Una fuente emite partículas con ángulo uniforme $\theta \in [-0{,}45\pi, 0{,}45\pi]$ hacia un detector recto a $L = 0{,}6$ m, y se pide la distribución de la posición $x$ en el detector.

| Ángulo de emisión | Posición en el detector |
|:---:|:---:|
| ![Histograma plano de 10 millones de ángulos uniformes en 100 bins](entradas/calculo-numerico-montecarlo/detector-angulo.png) | ![Histograma normalizado de la posición en el detector: un pico en 0 con colas que llegan hasta más o menos 3,8](entradas/calculo-numerico-montecarlo/detector-x.png) |

**El fallo.** Por la geometría, $\tan\theta = x/L$, es decir, $x = L\tan\theta$. El código aplicaba `atan(muestra/L)`, la transformación inversa, y obtenía una distribución en U acotada en $\lvert x\rvert < 1{,}17$; además, el apartado 3 contaba sobre los ángulos (`muestra`) y no sobre las posiciones, así que `prob_mayor_3` salía 0. Con la transformación correcta, la densidad es una Cauchy truncada,

$$f(x) = \frac{1}{0{,}9\pi}\,\frac{L}{L^2 + x^2}, \qquad \lvert x\rvert \le L\tan(0{,}45\pi) = 3{,}79,$$

y las probabilidades del apartado 3 son $P(\lvert x\rvert < 1) = 0{,}729$ y $P(\lvert x\rvert > 3) = 0{,}029$, tanto exactas como con $10^7$ partículas (0,7289 y 0,0285). El apartado 5 integraba `atan(x/L)` en lugar de esta PDF; ahora la integral entre −1 y 1 da 0,7288, la misma probabilidad.

La segunda parte del script, el problema 3 del enunciado, usaba $\alpha = 2$, $\beta = 3$ y $c = 1$ en lugar de los pedidos, $c = 6$, $\alpha = 10$ y $\beta = 5$. Para el valor que supera al 80 % de la población sumaba la PDF sin multiplicar por el paso, lo que no es una probabilidad; ahora usa la CDF y da $x = 8{,}2$ (exacto, $c\,(0{,}8^{-1/\beta} - 1)^{-1/\alpha} = 8{,}17$). También se dibuja en una figura propia, porque antes sobrescribía la de la PDF del detector, y el histograma de ángulos usa los 100 bins que pide el enunciado.

### Código

#### Ejercicio_particulas.m

```matlab
% apartado 1    

muestra = -0.45 * pi + (0.9*pi)*rand(1e7,1);

hist(muestra, 100) % el enunciado pide 100 bins

% apartado 2
L = 0.6;

% Por la geometría, tan(theta) = x/L, así que x = L*tan(theta)
sensor_muestra = L*tan(muestra);

figure(2)
histogram(sensor_muestra, 100, 'Normalization', 'pdf', 'FaceColor', [0.7 0.7 0.9]);

figure(3)
histogram(sensor_muestra,100,'Normalization','cdf')

% apartado 3

mayor_que_3 = abs(sensor_muestra)>3;

prob_mayor_3 = sum(mayor_que_3/1e7)


menor_que_1 = abs(sensor_muestra)<1;

prob_menor_1 = sum(menor_que_1)/1e7


% apartado 4 y 5
% PDF(theta) = 1/(0.9*pi) en [-0.45*pi, 0.45*pi]. Con x = L*tan(theta),
% PDF(x) = PDF(theta)*dtheta/dx = (1/(0.9*pi)) * L/(L^2 + x^2), |x| <= L*tan(0.45*pi)
pdf_x = @(x) L ./ (0.9*pi*(L^2 + x.^2));
x = -1:0.01:1;
figure(4);
plot(x,pdf_x(x))

integral_pdf =2* integral(pdf_x,0,1);

disp(integral_pdf)





%% Ejercicio 3
% Parámetros del enunciado
c = 6;
a = 10;
b = 5;
cdf = @(x) (1+(x/c)^(-a))^(-b);

pdf = @(x) (a*b)/(c*(1/(x/c).^a + 1).^(b + 1).*(x/c)^(a + 1));


x = 4:0.1:12;

for i =1:length(x)

    valores(i) = pdf(x(i));
end

figure(5)
plot(x,valores)


int = 0;
i = 1;
while  int <0.8

i = i +1;

% Probabilidad acumulada hasta x(i): se usa la CDF (sumar la PDF
% sin multiplicar por el paso 0.1 no da una probabilidad)
int = cdf(x(i));

end


disp(x(i))
```

## Random walk

### Partículas en un perfil de energía

5000 partículas empiezan repartidas uniformemente en $[-3, 3]$, sobre una meseta de 0,5 eV entre $x = -5$ y $x = 5$, con rampas hasta $\pm 7$ y energía 0 fuera. En cada uno de los 3000 pasos, cada partícula salta $\pm 0{,}1$ y el salto solo se acepta si la energía no sube.

| Perfil de energía | Posiciones tras 3000 pasos |
|:---:|:---:|
| ![Perfil de energía: meseta de 0,5 eV entre -5 y 5 con rampas hasta -7 y 7](entradas/calculo-numerico-montecarlo/energia.png) | ![Histograma de posiciones finales: parte de las partículas siguen en la meseta y el resto ha caído fuera de las rampas](entradas/calculo-numerico-montecarlo/particulas-final.png) |

*Media 0,006, moda −7,56 y energía total 653 eV: unas 1300 partículas, la cuarta parte, siguen en la meseta. Las que bajan por una rampa ya no pueden volver a subir, así que para ellas el borde en $\pm 7$ hace de pared: se acumulan junto a él mientras se difunden hacia fuera. Con tres grupos, la media (próxima a 0 por simetría) no describe la distribución, y la moda sobre valores redondeados a 0,01 depende mucho del azar; es más fiable leerla en el histograma.*

### Difusión de iones en 3D

200 iones A (10³ saltos por segundo) y 100 iones B (10⁴) saltan 1 µm en una de las 6 direcciones durante 1 s, primero sin campo y después con un campo en $+x$ que triplica la probabilidad de saltar hacia $+x$ y divide entre tres la de $-x$.

![Posiciones finales de los iones en 3D: sin campo forman dos nubes centradas en el origen; con campo se desplazan en x, mucho más los rápidos](entradas/calculo-numerico-montecarlo/iones-3d.png)

![Evolución del RMS con el tiempo: sin campo crece como la raíz del tiempo y se queda en decenas de micras; con campo crece linealmente hasta unas 4400 micras para B](entradas/calculo-numerico-montecarlo/iones-rms.png)

*Sin campo el RMS crece como $\sqrt{n}$: $\sqrt{1000} = 32$ µm para A y $\sqrt{10^4} = 100$ µm para B. Con campo, cada salto avanza de media $1/2 - 1/18 = 4/9$ µm en $x$, y la deriva domina: unas 440 µm para A y 4400 µm para B.*

### Código

#### Ejercicio1.m

```matlab
x = -15:0.01:15;        % Vector de posiciones
E = zeros(size(x));     % Inicializamos Energía a 0


for i = 1:length(x)
    E(i) = obtener_energia(x(i));
end

plot(x, E, 'LineWidth', 2); 
grid on; xlabel('x'); ylabel('E (eV)'); title('Función de Energía');
ylim([-0.1 0.6]);


% % 1. PARÁMETROS DE LA SIMULACIÓN
N = 5000;           % Número de partículas
T_steps = 3000;     % Pasos de tiempo
dx = 0.1;           % Tamaño del salto (step size)
% Nota: El enunciado no especifica dx. Usamos 0.1 para un movimiento suave.

% % 2. INICIALIZACIÓN
% % Distribución uniforme en el intervalo [-3, 3]
% % Fórmula: a + (b-a)*rand
pos = -3 + (3 - (-3)) * rand(N, 1); %U[-3,3]
% 
% % Calculamos la energía inicial
for i =1:N
    E_old(i) = obtener_energia(pos(i)); 
end

% % 3. BUCLE DE TIEMPO (Evolución)


for t = 1:T_steps
    
    for i = 1:N % para cada particula
        decision = rand;
        if decision>0.5
            direction = +1; % Genera +1 o -1
        else
            direction = -1;
        end
        jump = direction * dx;
    
        % B. Propuesta de nueva posición
        pos_new(i) = pos(i) + jump;
    
        % C. Evaluar Energía
        E_new(i) = obtener_energia(pos_new(i));
    
        % D. Regla de decisión (Energy Check)
        % Si E_new <= E_old, aceptamos el salto. Si no, nos quedamos igual (undo).
        if E_new(i) <= E_old(i)
    
            E_old(i) = E_new(i); % Actualizamos su energía actual
            pos(i) = pos_new(i); % Actualizamos la posición de la partícula

        end
    end
end
% 
% % 4. RESULTADOS Y ESTADÍSTICAS
% 
% % A. Graficar Histograma (50 bins)
figure('Color', 'w');
histogram(pos, 50, 'FaceColor', [0.2 0.6 0.2]);
grid on;
title('Distribución final de las partículas (t=3000)');
xlabel('Posición x');
ylabel('Número de partículas');
xline(-7, 'r--'); xline(7, 'r--'); % Límites de la zona de energía cero
% 
% % B. Calcular Media y Moda
media_pos = mean(pos);
fprintf("la media es %f \n",media_pos)
% 
% % Cálculo de la moda usando los bins del histograma
moda = mode(round(pos,2));
fprintf("la moda es %f \n",moda)
% 
% % C. Energía TOTAL
energia_total = sum(E_old);
fprintf('Energía TOTAL de todas las partículas: %.4f eV\n', energia_total);

function E = obtener_energia(val)

        if val < -7
            E = 0;
            
        elseif val >= -7 && val < -5
            % Rampa de subida
            E = 0.25 * (val + 7);
            
        elseif val >= -5 && val <= 5
            % Meseta
            E = 0.5;
            
        elseif val > 5 && val <= 7
            % Rampa de bajada
            E = -0.25 * (val - 7);
            
        else % val > 7
            E = 0;
        end
end
```

#### Ejercicio2.m

```matlab
clear; clc; close all;

% --- 1. PARÁMETROS DEL SISTEMA ---
T_total = 1;        % Tiempo total de simulación (segundos)
step_size = 1;      % Tamaño del salto (micrómetros)

% Especie A
nA = 200;           % Número de iones
freqA = 1e3;        % Saltos por segundo (Hz)
stepsA = freqA * T_total; % Total de pasos

% Especie B
nB = 100;           % Número de iones
freqB = 1e4;        % Saltos por segundo (Hz)
stepsB = freqB * T_total; % Total de pasos

% --- 2. DEFINICIÓN DE PROBABILIDADES ---
% Direcciones: [+x, -x, +y, -y, +z, -z]

% Escenario 1: Sin Campo (Isotrópico)
% Todas las direcciones igual de probables (1/6)
probs_no_field = [1/6, 1/6, 1/6, 1/6, 1/6, 1/6];

% Escenario 2: Con Campo Eléctrico en X
% P(+x) se multiplica por 3 -> 3/6 = 1/2
% P(-x) se divide por 3    -> (1/6)/3 = 1/18
% La suma de X es 1/2 + 1/18 = 10/18. Quedan 8/18 para Y y Z.
% Repartimos el resto equitativamente entre las 4 direcciones restantes (+y,-y,+z,-z)
rem_prob = (1 - (1/2 + 1/18)) / 4; 
probs_field = [1/2, 1/18, rem_prob, rem_prob, rem_prob, rem_prob];

% --- 3. SIMULACIÓN (LLAMADA A FUNCIONES) ---
fprintf('Simulando Escenario 1 (Sin Campo)...\n');
[PosA_NF, timeA] = simular_walk(nA, stepsA, T_total, probs_no_field);
[PosB_NF, timeB] = simular_walk(nB, stepsB, T_total, probs_no_field);

fprintf('Simulando Escenario 2 (Con Campo)...\n');
[PosA_F, ~] = simular_walk(nA, stepsA, T_total, probs_field);
[PosB_F, ~] = simular_walk(nB, stepsB, T_total, probs_field);

% --- 4. CÁLCULO RMS (Root Mean Square Displacement) ---
rmsA_NF = calcular_rms(PosA_NF);
rmsB_NF = calcular_rms(PosB_NF);
rmsA_F  = calcular_rms(PosA_F);
rmsB_F  = calcular_rms(PosB_F);

% Para la colección completa, interpolamos A para sumar con B en el mismo tiempo
rmsTotal_NF = calcular_rms_combinado(PosA_NF, PosB_NF, timeA, timeB);
rmsTotal_F  = calcular_rms_combinado(PosA_F, PosB_F, timeA, timeB);

% --- 5. GRAFICAR ---

% FIGURA 1: Distribución Final 3D (Scatter)
figure('Color','w', 'Position', [100, 100, 1000, 500]);

subplot(1,2,1);
plot3(PosA_NF(:,1,end), PosA_NF(:,2,end), PosA_NF(:,3,end), 'r.', 'MarkerSize', 10); hold on;
plot3(PosB_NF(:,1,end), PosB_NF(:,2,end), PosB_NF(:,3,end), 'b.', 'MarkerSize', 10);
title('Escenario 1: Sin Campo Eléctrico');
xlabel('X (\mu m)'); ylabel('Y (\mu m)'); zlabel('Z (\mu m)');
legend('Especie A (Lenta)', 'Especie B (Rápida)');
grid on; axis equal;
view(3);

subplot(1,2,2);
plot3(PosA_F(:,1,end), PosA_F(:,2,end), PosA_F(:,3,end), 'r.', 'MarkerSize', 10); hold on;
plot3(PosB_F(:,1,end), PosB_F(:,2,end), PosB_F(:,3,end), 'b.', 'MarkerSize', 10);
title('Escenario 2: Campo Eléctrico (+X)');
xlabel('X (\mu m)'); ylabel('Y (\mu m)'); zlabel('Z (\mu m)');
legend('Especie A', 'Especie B');
grid on; axis equal;
view(3);

% FIGURA 2: Evolución RMS
figure('Color','w');
plot(timeA, rmsA_NF, 'r--', 'LineWidth', 1.5); hold on;
plot(timeB, rmsB_NF, 'b--', 'LineWidth', 1.5);
plot(timeB, rmsTotal_NF, 'k--', 'LineWidth', 2); % Usamos tiempo de B (más fino)
plot(timeA, rmsA_F, 'r-', 'LineWidth', 1.5);
plot(timeB, rmsB_F, 'b-', 'LineWidth', 1.5);
plot(timeB, rmsTotal_F, 'k-', 'LineWidth', 2);

title('Evolución del Desplazamiento Cuadrático Medio (RMS)');
xlabel('Tiempo (s)'); ylabel('RMS (\mu m)');
legend('A (Sin Campo)', 'B (Sin Campo)', 'Total (Sin Campo)', ...
       'A (Con Campo)', 'B (Con Campo)', 'Total (Con Campo)', 'Location', 'NorthWest');
grid on;

% -----------------------------------------------------------
% FUNCIONES AUXILIARES
% -----------------------------------------------------------
function [Pos, timeVec] = simular_walk(N_part, N_steps, T_max, probs)
    % Matriz de desplazamientos posibles: [dx, dy, dz]
    moves = [ 1  0  0;  % +x
             -1  0  0;  % -x
              0  1  0;  % +y
              0 -1  0;  % -y
              0  0  1;  % +z
              0  0 -1]; % -z
          
    % Generar índices aleatorios (1 a 6) basados en las probabilidades
    % randsample es lento en bucles, usamos histcounts o rand propio
    R = rand(N_steps, N_part);
    cumProbs = [0, cumsum(probs)];
    
    % Inicializar matriz de saltos (Pasos x Particulas x Dimensiones)
    jump_indices = zeros(N_steps, N_part);
    
    % Vectorización de la elección de dirección
    for k = 1:6
        mask = (R > cumProbs(k)) & (R <= cumProbs(k+1));
        jump_indices(mask) = k;
    end
    
    % Convertir índices a desplazamientos dx, dy, dz
    dx = zeros(N_steps, N_part);
    dy = zeros(N_steps, N_part);
    dz = zeros(N_steps, N_part);
    
    % Mapeo (un poco lento pero claro) - optimizado sería con reshape
    % Para hacerlo rápido en Matlab puro:
    dX_map = moves(:,1); dY_map = moves(:,2); dZ_map = moves(:,3);
    dx = dX_map(jump_indices);
    dy = dY_map(jump_indices);
    dz = dZ_map(jump_indices);
    
    % Calcular posición acumulada (Trayectoria)
    % Dimensión 1 es el tiempo. Concatenamos el origen (0,0,0) al inicio.
    PosX = [zeros(1, N_part); cumsum(dx)];
    PosY = [zeros(1, N_part); cumsum(dy)];
    PosZ = [zeros(1, N_part); cumsum(dz)];
    
    % Empaquetar en tensor [Particula, Dimension, Tiempo]
    % Para plotear facil, permutamos a [Particula, 3, Pasos]
    Pos = zeros(N_part, 3, N_steps+1);
    Pos(:,1,:) = PosX';
    Pos(:,2,:) = PosY';
    Pos(:,3,:) = PosZ';
    
    timeVec = linspace(0, T_max, N_steps+1);
end

function rms_curve = calcular_rms(PosMatrix)
    % PosMatrix es [N_part, 3, N_steps]
    % R^2 = x^2 + y^2 + z^2
    sq_dist = squeeze(sum(PosMatrix.^2, 2)); % Sumamos dimensiones (x,y,z)
    mean_sq_dist = mean(sq_dist, 1);         % Promedio sobre particulas
    rms_curve = sqrt(mean_sq_dist);          % Raíz
end

function rms_total = calcular_rms_combinado(PosA, PosB, tA, tB)
    % Interpolamos el RMS de A para que coincida con los tiempos de B
    % (Ya que B tiene más resolución temporal)
    
    rmsA = calcular_rms(PosA);
    sqA  = rmsA.^2; % Regresamos a distancia cuadrática media
    
    rmsB = calcular_rms(PosB);
    sqB  = rmsB.^2;
    
    % Interpolación lineal de sqA al vector de tiempo tB
    sqA_interp = interp1(tA, sqA, tB, 'linear');
    
    % Promedio ponderado (nA particulas vs nB particulas)
    nA = size(PosA, 1);
    nB = size(PosB, 1);
    
    mean_sq_total = (sqA_interp * nA + sqB * nB) / (nA + nB);
    rms_total = sqrt(mean_sq_total);
end
```

## Montecarlo cinético (KMC)

### Polimerización

200 moléculas de iniciador $I_2$ y $10^7$ de monómero $M$ reaccionan durante 10 minutos con cuatro reacciones: $I_2 \to 2I$, $I + M \to IM$, $IM + M \to IM$ (la cadena crece) y $2IM \to IMMI$ (dos cadenas se cierran).

![Figura original de KMC.m: número de moléculas frente al tiempo, sin leyenda y con el eje vertical limitado a 500](entradas/calculo-numerico-montecarlo/kmc-original.png)

*La figura del script tal cual: sin leyenda, y con `ylim([0 500])` el monómero queda fuera de la escala.*

![Dos paneles: el monómero baja de 10 millones a unos 0,6 millones en 600 s; el iniciador se agota en un minuto, las cadenas abiertas suben hasta unas 330 y luego bajan mientras crece el polímero cerrado](entradas/calculo-numerico-montecarlo/kmc.png)

*Añadida, con el mismo algoritmo y un estado guardado cada 1000 eventos. En 10 minutos hay 9,4 millones de eventos y se consume el 94 % del monómero. El iniciador se agota en poco más de un minuto; las cadenas abiertas $IM$ llegan a unas 330 y después se van cerrando en polímero $IMMI$ (164 al final).*

Casi todos los eventos son la reacción de propagación $IM + M \to IM$, porque su tasa $k_p\,n_{IM}\,n_M$ multiplica por $10^7$ moléculas de monómero.

### Llamadas de spam (Poisson)

Una familia recibe de media 2 llamadas de *spam* por semana, es decir, $\lambda = 2/7$ por día. Se simulan 30 días con KMC para 20.000 familias y se compara con la Poisson de media $\lambda T = 8{,}57$.

| Una familia | 20.000 familias |
|:---:|:---:|
| ![Llamadas acumuladas de una familia durante 30 días](entradas/calculo-numerico-montecarlo/poisson-trayectoria.png) | ![Histograma del número de llamadas frente a la Poisson teórica](entradas/calculo-numerico-montecarlo/poisson-histograma.png) |

| Resultado | Código original | Corregido | Exacto |
|---|---|---|---|
| Media | 9,568 | 8,568 | $\lambda T = 8{,}571$ |
| Moda | 9 | 8 | 8 |
| $P(\text{más de 9 llamadas})$ | 0,485 | 0,357 | 0,356 |

**El fallo.** El bucle `while t < T` sumaba la llamada antes de comprobar si había caído dentro del plazo, así que contaba siempre una de más: la que llega después del día 30. Con la misma semilla, el código original da exactamente una llamada más por familia que el corregido. El propio enunciado lo avisa y pide envolver el evento en `if t < T`, que es la corrección. El 0,485 coincidía con $P(N > 8)$ de la Poisson, que vale 0,487.

En el histograma el fallo no se veía porque había otro que lo compensaba: `plot(prob_vector)` dibujaba $P(N = k)$ en la posición $k + 1$, porque MATLAB indexa desde 1, y la curva teórica se desplazaba a la derecha lo mismo que la simulación. Ahora la curva se dibuja con `plot(0:25, prob_vector)` y el histograma usa los bordes `-0.5:1:25.5`, para que cada barra quede centrada en su número de llamadas.

### Código

#### KMC.m

```matlab
%% Ejercicio monomeros

% Numero en cada estado
n_I2 = 200;
n_M = 1e7;
n_I = 0;
n_IM = 0;
n_IMMI = 0;

% Las constantes en cada reaccion

k_I2 = 7e-2;  %I2 -> 2I
k_i = 5e-2; % I + M -> IM
k_p = 3e-5; % IM + M -> M
k_e =1e-5; % 2IM -> IMMI

% Defino las variables temporales
T = 600; % a los 10 mins
t = 0;

% inicializo un contador
k = 1;


% KMC
while (t<T) && (n_M>0)

   % probabilidades de los eventos
   prob_I2 = k_I2 * n_I2;
   prob_IM = k_i * n_I * n_M;
   prob_p = k_p * n_IM * n_M;
   prob_e = k_e * n_IM^2;

   % prob total

   prob_total = prob_I2 + prob_IM + prob_p + prob_e;
    
   delta_t = - log(rand)/prob_total;
   t = t + delta_t;

   % Seleccion de evento
   select = rand * prob_total;

   if select < prob_I2
        %I2 -> 2I
        n_I2 = n_I2-1;
        n_I = n_I + 2;

   elseif select < prob_I2 + prob_IM 
       % I + M -> IM
       n_I = n_I-1;
       n_M = n_M-1;
       n_IM = n_IM + 1;

   elseif select < prob_I2 + prob_IM + prob_p
       % IM + M -> IM
       n_M = n_M-1;

   else
        % 2IM -> IMMI
        n_IM = n_IM -2;
        n_IMMI = n_IMMI +1;
   end


    %Output , s t o r i n g i n vector
    tiempo ( k ) = t ;
    I2_vector( k ) =n_I2; 
    I_vector( k ) =n_I; 
    M_vector( k ) =n_M;
    IM_vector( k ) =n_IM;
    IMMI_vector( k ) = n_IMMI;
    k=k +1;


end

plot(tiempo,I2_vector,tiempo,I_vector,tiempo,IM_vector,tiempo,IMMI_vector,tiempo,M_vector)
ylim([0 500])
```

#### Añadido: figura_kmc.m

```matlab
% Figura añadida para KMC.m: el mismo algoritmo, guardando un estado de cada 1000 eventos,
% con el monómero en un panel aparte como pide el enunciado

n_I2 = 200; n_M = 1e7; n_I = 0; n_IM = 0; n_IMMI = 0;
k_I2 = 7e-2; k_i = 5e-2; k_p = 3e-5; k_e = 1e-5;
T = 600; t = 0; k = 0; j = 1;
H = zeros(12000, 6); H(1,:) = [0 n_I2 n_I n_M n_IM n_IMMI];
while (t < T) && (n_M > 0)
  a = k_I2*n_I2; b = k_i*n_I*n_M; c = k_p*n_IM*n_M; e = k_e*n_IM^2; R = a + b + c + e;
  t = t - log(rand)/R; s = rand*R;
  if s < a, n_I2 = n_I2 - 1; n_I = n_I + 2;
  elseif s < a + b, n_I = n_I - 1; n_M = n_M - 1; n_IM = n_IM + 1;
  elseif s < a + b + c, n_M = n_M - 1;
  else, n_IM = n_IM - 2; n_IMMI = n_IMMI + 1;
  end
  k = k + 1;
  if mod(k, 1000) == 0, j = j + 1; H(j,:) = [t n_I2 n_I n_M n_IM n_IMMI]; end
end
j = j + 1; H(j,:) = [t n_I2 n_I n_M n_IM n_IMMI]; H = H(1:j,:);

figure('Color', 'w', 'Position', [0 0 1100 430]);
subplot(1,2,1);
plot(H(:,1), H(:,4)/1e6, 'k', 'LineWidth', 2); grid on;
xlabel('Tiempo (s)'); ylabel('Moléculas (millones)'); title('Monómero M');
subplot(1,2,2);
plot(H(:,1), H(:,2), H(:,1), H(:,3), H(:,1), H(:,5), H(:,1), H(:,6), 'LineWidth', 1.5); grid on;
xlabel('Tiempo (s)'); ylabel('Moléculas'); title('Resto de especies');
legend('I_2', 'I', 'IM (cadenas abiertas)', 'IMMI (polímero)', 'Location', 'NorthEast');
fprintf('KMC: %d eventos, M final %d (%.1f %% consumido), IM %d, IMMI %d\n', k, n_M, 100*(1 - n_M/1e7), n_IM, n_IMMI);
```

#### KMC_poisson.m

```matlab

%% Ejercicio KMC Poisson

%% apartado a)

lambda = 2/7; % Media de llamadas en un día

T = 30;
t = 0;
llamadas = 0;
k = 1;

while t<T

    t = t-log(rand)/lambda;
    if t < T % solo cuenta las llamadas que llegan dentro del plazo
        llamadas = llamadas + 1;
        t_vector(k) = t;
        llamadas_vector(k) = llamadas;
        k = k+1;
    end

end

plot(t_vector,llamadas_vector)


%% Apartado b)

n_familias = 20000;

for i = 1:n_familias
    
    t = 0;
    llamadas = 0;
    k = 1;
    
    while t<T
    
        t = t-log(rand)/lambda;
        if t < T % solo cuenta las llamadas que llegan dentro del plazo
            llamadas = llamadas + 1;
            k = k+1;
        end
    
    end
    total_llamadas(i) = llamadas;

end

% 2a)
media = mean(total_llamadas)
%2b)
moda = mode(total_llamadas)
%2b)
prob_mas_9 = sum(total_llamadas>9)/n_familias

%% Apartado c)

% Definimos el vector con los valores de k



for k =  0:25

    prob_vector(k+1) = (lambda*T)^k*exp(-lambda*T)/factorial(k);

end

%% Apartado d)

figure;
% bins centrados en los enteros, y P(N = k) dibujada en k (prob_vector(k+1))
histogram(total_llamadas,-0.5:1:25.5,Normalization="pdf")
hold on;
plot(0:25,prob_vector)
```
