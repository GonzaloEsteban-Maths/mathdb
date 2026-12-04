<!-- notebook -->
# Notebook: segmentación para marketing con SOM

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1ieDrAKS-L-eb8bKAMqxNOENw9eW9ovSJ)*

```python
!pip install minisom
```

```text
Requirement already satisfied: minisom in /usr/local/lib/python3.12/dist-packages (2.3.6)
```

```python
from minisom import MiniSom
from sklearn.datasets import load_wine
from sklearn.preprocessing import MinMaxScaler
import matplotlib.pyplot as plt
import numpy as np
```

## Proyecto de Análisis de campañas de Marketing

### 1. Motivación

En el ecosistema actual del marketing digital, existe una saturación de herramientas y plataformas especializadas en publicidad *online*. Si bien la segmentación de audiencias se ha convertido en un proceso altamente automatizado gracias a gigantes como **Facebook Ads** o **Google Ads**, esta eficiencia conlleva un costo de oportunidad crítico: la pérdida de control sobre el conocimiento profundo del cliente.

#### El problema de la "Caja Negra"
Los algoritmos de estas plataformas son capaces de desplegar anuncios personalizados con una precisión asombrosa; sin embargo, operan frecuentemente como modelos de **caja negra**. Como anunciantes, a menudo obtenemos resultados positivos sin comprender realmente los criterios subyacentes de la segmentación o el porqué de la afinidad de un usuario con un anuncio específico. Esta opacidad oculta información vital sobre el perfil real del *buyer persona*, delegando la inteligencia de negocio a sistemas externos de terceros.

#### Objetivos del Trabajo
El propósito de esta investigación no es simplemente alcanzar una segmentación perfecta, sino **reivindicar la capacidad de inferencia** sobre nuestra propia base de datos. Los objetivos principales se centran en:

* **Análisis de Rendimiento:** Identificar con claridad en qué sectores o nichos específicos ha funcionado mejor una campaña u otra.
* **Segmentación Transparente:** Implementar una estrategia de segmentación propia y auditable utilizando algoritmos de **aprendizaje no supervisado** (*Unsupervised Learning*).
* **Generación de Insights:** Extraer patrones de comportamiento que permitan definir perfiles de clientes de forma independiente a las herramientas comerciales.

#### Metodología Propuesta
Para lograr una segmentación robusta y técnicamente fundamentada, se explorará el uso y comparativa de los siguientes modelos:

1.  **K-means:** Para establecer agrupaciones basadas en la proximidad a centroides.
2.  **DB-SCAN:** Para identificar segmentos basados en la densidad de los datos, permitiendo detectar patrones irregulares y valores atípicos (*outliers*).
3.  **Self-Organizing Maps (SOM):** Para visualizar y categorizar datos de alta dimensionalidad en mapas bidimensionales, facilitando la interpretación de perfiles complejos.

> **Conclusión:** Este enfoque busca transformar datos brutos en conocimiento accionable, permitiendo que la estrategia de marketing se base en el entendimiento real del cliente y no solo en la ejecución automatizada de algoritmos opacos.

### 2.- Carga de datos

```python
import kagglehub
import pandas as pd
import os

# 1. Descargar la última versión del dataset
path = kagglehub.dataset_download("imakash3011/customer-personality-analysis")

# 2. Localizar el archivo CSV dentro de la carpeta descargada
# El archivo principal de este dataset se llama 'marketing_campaign.csv'
file_name = "marketing_campaign.csv"
full_path = os.path.join(path, file_name)

# 3. Cargar el dataset en un DataFrame de Pandas
# Nota: Usamos sep='\t' porque los datos vienen delimitados por tabuladores
df = pd.read_csv(full_path, sep='\t')

# 4. Inspección inicial
print("--- Información General ---")
df.info()


# imputamos por la mediana
df['Income'] = df['Income'].fillna(df['Income'].median())
```

```text
Downloading to /root/.cache/kagglehub/datasets/imakash3011/customer-personality-analysis/1.archive...
Extracting files...
--- Información General ---
<class 'pandas.core.frame.DataFrame'>
RangeIndex: 2240 entries, 0 to 2239
Data columns (total 29 columns):
 #   Column               Non-Null Count  Dtype  
---  ------               --------------  -----  
 0   ID                   2240 non-null   int64  
 1   Year_Birth           2240 non-null   int64  
 2   Education            2240 non-null   object 
 3   Marital_Status       2240 non-null   object 
 4   Income               2216 non-null   float64
 5   Kidhome              2240 non-null   int64  
 6   Teenhome             2240 non-null   int64  
 7   Dt_Customer          2240 non-null   object 
 8   Recency              2240 non-null   int64  
 9   MntWines             2240 non-null   int64  
 10  MntFruits            2240 non-null   int64  
 11  MntMeatProducts      2240 non-null   int64  
 12  MntFishProducts      2240 non-null   int64  
 13  MntSweetProducts     2240 non-null   int64  
 14  MntGoldProds         2240 non-null   int64  
 15  NumDealsPurchases    2240 non-null   int64  
 16  NumWebPurchases      2240 non-null   int64  
 17  NumCatalogPurchases  2240 non-null   int64  
 18  NumStorePurchases    2240 non-null   int64  
 19  NumWebVisitsMonth    2240 non-null   int64  
 20  AcceptedCmp3         2240 non-null   int64  
 21  AcceptedCmp4         2240 non-null   int64  
 22  AcceptedCmp5         2240 non-null   int64  
 23  AcceptedCmp1         2240 non-null   int64  
 24  AcceptedCmp2         2240 non-null   int64  
 25  Complain             2240 non-null   int64  
 26  Z_CostContact        2240 non-null   int64  
 27  Z_Revenue            2240 non-null   int64  
 28  Response             2240 non-null   int64  
dtypes: float64(1), int64(25), object(3)
memory usage: 507.6+ KB
```

Codificacion de variables

```python
# Hacemos dummies el estado marital
#dummies = pd.get_dummies(df['Marital_Status'], prefix='Marital')
#df = pd.concat([df, dummies], axis=1)
df.drop(columns='Marital_Status', inplace=True)

# Convertimos la fecha a días de cliente
df['Dt_Customer'] = pd.to_datetime(df['Dt_Customer'], dayfirst=True)
fecha_referencia = df['Dt_Customer'].max()
df['Customer_Days'] = (fecha_referencia - df['Dt_Customer']).dt.days
df = df.drop('Dt_Customer', axis=1)

# Codificamos education de forma ordinal
education_mapping = {
    'Basic': 0,
    '2n Cycle': 1,
    'Graduation': 2,
    'Master': 3,
    'PhD': 4
}
df['Education'] = df['Education'].map(education_mapping)
```

Vamos a limpiar las columnas de costes y cammpañas anteriores

```python
# Creamos un DataFrame independiente para la información de campañas
# Esto nos servirá para la fase de inferencia y validación posterior
df_campaigns = df[['AcceptedCmp1', 'AcceptedCmp2', 'AcceptedCmp3',
                   'AcceptedCmp4', 'AcceptedCmp5', 'Response']].copy()

# Definimos las columnas de ruido que vamos a eliminar totalmente
# NOTA: Las campañas anteriores (AcceptedCmp1-5) se mantienen en df_train
# ya que son señales predictivas relevantes (historial de respuesta del cliente)
cols_to_drop = ['ID', 'Z_CostContact', 'Z_Revenue', 'Response']

df_train = df.drop(columns=cols_to_drop)
```

### 3.- Análisis de datos usando SOM

```python


# ── SOM con más iteraciones y mejor convergencia ─────────────────────
scaler = MinMaxScaler()
X_scaled = scaler.fit_transform(df_train)

som = MiniSom(x=20, y=20, input_len=X_scaled.shape[1],
              sigma=1.5, learning_rate=0.5,
              neighborhood_function='gaussian', random_seed=42)

som.random_weights_init(X_scaled)
som.train_batch(X_scaled, num_iteration=10000, verbose=True)  # batch es más estable

# ── Coordenadas de neuronas ganadoras ────────────────────────────────
w_x, w_y = zip(*[som.winner(x) for x in X_scaled])
w_x = np.array(w_x)
w_y = np.array(w_y)

# ── Diagnóstico: ¿se distribuyen las neuronas? ───────────────────────
unique_neurons = len(set(zip(w_x, w_y)))
print(f"Neuronas únicas activadas: {unique_neurons} / 100")

# ── Visualización corregida ───────────────────────────────────────────
campañas = ['AcceptedCmp1', 'AcceptedCmp2', 'AcceptedCmp3',
            'AcceptedCmp4', 'AcceptedCmp5', 'Response']

colors        = ['#cccccc', '#FF6B00']
labels_target = ['No Aceptó', 'Aceptó']
alphas        = [0.15, 0.95]
sizes         = [25, 60]
jitter        = 0.6   # ← añadido aquí

umatrix = som.distance_map()

for col in campañas:
    fig, ax = plt.subplots(figsize=(10, 8))

    im = ax.pcolor(umatrix.T, cmap='bone_r', vmin=0, vmax=1, alpha=0.6)
    plt.colorbar(im, ax=ax, label='Distancia entre neuronas (U-Matrix)')

    y_current = df_campaigns[col].values

    for target_value in [0, 1]:
        idx = (y_current == target_value)
        if np.any(idx):
            pos_x = w_x[idx] + 0.5 + (np.random.rand(np.sum(idx)) - 0.5) * jitter
            pos_y = w_y[idx] + 0.5 + (np.random.rand(np.sum(idx)) - 0.5) * jitter

            ax.scatter(pos_x, pos_y,
                       s=sizes[target_value],
                       c=colors[target_value],
                       label=f"{labels_target[target_value]} (n={np.sum(idx)})",
                       edgecolors='none' if target_value == 0 else '#cc4400',
                       linewidths=0.5,
                       alpha=alphas[target_value])

    ax.set_xlim(0, 20)
    ax.set_ylim(0, 20)
    ax.set_xticks(range(21))   # ← corregido: 0..20
    ax.set_yticks(range(21))   # ← corregido: 0..20
    ax.legend(loc='upper right', frameon=True, facecolor='white', fontsize=11)
    ax.set_title(f"Segmentación SOM: Respuesta a {col}", fontsize=15)
    ax.grid(True, linestyle='--', alpha=0.4)
    plt.tight_layout()
    plt.show()
```

```text
 [ 10000 / 10000 ] 100% - 0:00:00 left 
 quantization error: 0.3728213863206365
Neuronas únicas activadas: 341 / 100
```

![Salida de la celda 12](entradas/rna-no-supervisadas/marketing/celda12-1.jpg)

![Salida de la celda 12](entradas/rna-no-supervisadas/marketing/celda12-2.jpg)

![Salida de la celda 12](entradas/rna-no-supervisadas/marketing/celda12-3.jpg)

![Salida de la celda 12](entradas/rna-no-supervisadas/marketing/celda12-4.jpg)

![Salida de la celda 12](entradas/rna-no-supervisadas/marketing/celda12-5.jpg)

![Salida de la celda 12](entradas/rna-no-supervisadas/marketing/celda12-6.jpg)

Como se puede observar hay zonas

```python
campañas = ['AcceptedCmp1', 'AcceptedCmp2', 'AcceptedCmp3', 'AcceptedCmp4', 'AcceptedCmp5']

colors  = ['#cccccc', '#FF6B00']
labels_target = ['No Aceptó', 'Aceptó']
alphas  = [0.15, 0.95]
sizes   = [25, 60]
jitter  = 0.6

umatrix = som.distance_map()

fig, axes = plt.subplots(2, 3, figsize=(18, 12))
axes = axes.flatten()

for i, col in enumerate(campañas):
    ax = axes[i]

    im = ax.pcolor(umatrix.T, cmap='bone_r', vmin=0, vmax=1, alpha=0.6)

    y_current = df_campaigns[col].values

    for target_value in [0, 1]:
        idx = (y_current == target_value)
        if np.any(idx):
            pos_x = w_x[idx] + 0.5 + (np.random.rand(np.sum(idx)) - 0.5) * jitter
            pos_y = w_y[idx] + 0.5 + (np.random.rand(np.sum(idx)) - 0.5) * jitter

            ax.scatter(pos_x, pos_y,
                       s=sizes[target_value],
                       c=colors[target_value],
                       label=f"{labels_target[target_value]} (n={np.sum(idx)})",
                       edgecolors='none' if target_value == 0 else '#cc4400',
                       linewidths=0.5,
                       alpha=alphas[target_value])

    ax.set_xlim(0, 20)
    ax.set_ylim(0, 20)
    ax.set_xticks(range(11))
    ax.set_yticks(range(11))
    ax.legend(loc='upper right', frameon=True, facecolor='white', fontsize=9)
    ax.set_title(col, fontsize=13, fontweight='bold')
    ax.grid(True, linestyle='--', alpha=0.4)

# Ocultar el 6º subplot (está vacío)
axes[5].set_visible(False)

# Colorbar compartida en el hueco del subplot vacío
cbar_ax = fig.add_axes([0.68, 0.08, 0.02, 0.35])
fig.colorbar(im, cax=cbar_ax, label='U-Matrix')

fig.suptitle('Segmentación SOM: Respuesta por Campaña', fontsize=16, fontweight='bold', y=1.01)
plt.tight_layout()
plt.show()
```

![Salida de la celda 14](entradas/rna-no-supervisadas/marketing/celda14-1.jpg)

```python
feature_names = df_train.columns

# Visualizar mapas de componentes (uno por variable)
plt.figure(figsize=(15, 25))
for i, feature in enumerate(feature_names):
    plt.subplot(7, 4, i+1)
    plt.title(feature)
    weights = np.rot90(som.get_weights()[:, :, i], k=1)
    plt.imshow(weights, cmap='plasma')
    plt.colorbar()
    plt.xticks([])
    plt.yticks([])
plt.tight_layout()
plt.show()
```

![Salida de la celda 15](entradas/rna-no-supervisadas/marketing/celda15-1.jpg)

```python
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
import pandas as pd

campañas = ['AcceptedCmp1', 'AcceptedCmp2', 'AcceptedCmp3', 'AcceptedCmp4', 'AcceptedCmp5']

# ── Entrenar un RF por campaña y recoger importances ─────────────────
importances_dict = {}
reports = {}
modelos  = {}   # ← guardamos modelos
X_tests  = {}   # ← guardamos X_test
y_tests  = {}   # ← guardamos y_test
feature_names_per_model = {}  # ← columnas usadas por cada modelo

for col in campañas:
    # Excluimos solo la campaña objetivo para evitar data leakage.
    # Las demás campañas anteriores se mantienen como features predictoras.
    X = df_train.drop(columns=[col]).copy()
    y = df_campaigns[col]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    rf = RandomForestClassifier(
        n_estimators=200,
        max_depth=8,
        class_weight='balanced',
        random_state=42,
        n_jobs=-1
    )
    rf.fit(X_train, y_train)

    # Guardar todo lo necesario para reutilizar después
    modelos[col]                 = rf
    X_tests[col]                 = X_test
    y_tests[col]                 = y_test
    feature_names_per_model[col] = X_train.columns.tolist()
    importances_dict[col]        = rf.feature_importances_
    reports[col]                 = classification_report(y_test, rf.predict(X_test), output_dict=True)
    print(f"✅ {col} — F1 (Aceptó): {reports[col]['1']['f1-score']:.3f}")

# ── Construir DataFrame de importances ───────────────────────────────
# Usamos las features de la primera campaña como índice base
# (todas tienen las mismas columnas menos su propia columna objetivo)
all_features = sorted(set(f for feats in feature_names_per_model.values() for f in feats))

importances_aligned = {}
for col in campañas:
    feat_list = feature_names_per_model[col]
    imp_series = pd.Series(importances_dict[col], index=feat_list)
    importances_aligned[col] = imp_series.reindex(all_features, fill_value=0)

df_importances = pd.DataFrame(importances_aligned)
df_importances['mean'] = df_importances.mean(axis=1)
df_importances = df_importances.sort_values('mean', ascending=True).drop(columns='mean')

# ── Plot único: barras horizontales agrupadas ─────────────────────────
n_features = len(df_importances)
bar_height  = 0.15
y_pos       = np.arange(n_features)
offsets     = np.linspace(-2, 2, len(campañas)) * bar_height
palette     = ['#FF6B00', '#2ecc71', '#3498db', '#9b59b6', '#e74c3c']

fig, ax = plt.subplots(figsize=(14, n_features * 0.45 + 2))

for j, (col, color) in enumerate(zip(campañas, palette)):
    ax.barh(y_pos + offsets[j],
            df_importances[col],
            height=bar_height,
            label=col,
            color=color,
            alpha=0.85,
            edgecolor='white',
            linewidth=0.4)

ax.set_yticks(y_pos)
ax.set_yticklabels(df_importances.index, fontsize=10)
ax.set_xlabel('Feature Importance', fontsize=11)
ax.set_title('Feature Importances por Campaña (Random Forest)',
             fontsize=14, fontweight='bold')
ax.legend(loc='lower right', frameon=True, facecolor='white', fontsize=10)
ax.grid(axis='x', linestyle='--', alpha=0.4)
ax.spines[['top', 'right']].set_visible(False)

plt.tight_layout()
plt.show()
```

```text
✅ AcceptedCmp1 — F1 (Aceptó): 0.571
✅ AcceptedCmp2 — F1 (Aceptó): 0.286
✅ AcceptedCmp3 — F1 (Aceptó): 0.444
✅ AcceptedCmp4 — F1 (Aceptó): 0.554
✅ AcceptedCmp5 — F1 (Aceptó): 0.651
```

![Salida de la celda 16](entradas/rna-no-supervisadas/marketing/celda16-1.png)

```python
import shap

campañas_shap = ['AcceptedCmp1', 'AcceptedCmp4', 'AcceptedCmp5']

for col in campañas_shap:
    print(f"\n📊 Calculando SHAP values para {col}...")

    explainer   = shap.TreeExplainer(modelos[col])
    shap_values = explainer.shap_values(X_tests[col])

    # ── Compatibilidad entre versiones de SHAP ───────────────────────
    # Versión antigua: lista [clase_0, clase_1] → shape (n_samples, n_features)
    # Versión nueva:   array 3D               → shape (n_samples, n_features, n_classes)
    if isinstance(shap_values, list):
        shap_class1 = shap_values[1]
    else:
        shap_class1 = shap_values[:, :, 1]

    print(f"   shap_values shape: {np.array(shap_class1).shape}")  # diagnóstico

    fig, ax = plt.subplots(figsize=(10, 8))
    shap.summary_plot(
        shap_class1,
        X_tests[col],
        feature_names=feature_names_per_model[col],
        plot_type='dot',
        max_display=15,
        show=False,
        plot_size=None
    )
    plt.title(f'SHAP Beeswarm — {col}', fontsize=14, fontweight='bold', pad=15)
    plt.tight_layout()
    plt.show()
```

```text

📊 Calculando SHAP values para AcceptedCmp1...
   shap_values shape: (448, 23)
```

![Salida de la celda 17](entradas/rna-no-supervisadas/marketing/celda17-1.png)

```text

📊 Calculando SHAP values para AcceptedCmp4...
   shap_values shape: (448, 23)
```

![Salida de la celda 17](entradas/rna-no-supervisadas/marketing/celda17-2.png)

```text

📊 Calculando SHAP values para AcceptedCmp5...
   shap_values shape: (448, 23)
```

![Salida de la celda 17](entradas/rna-no-supervisadas/marketing/celda17-3.png)

```python
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

# ── PCA sobre df_train (sin campañas) ───────────────────────────────
cols_pca = [c for c in df_train.columns if c not in
            ['AcceptedCmp1','AcceptedCmp2','AcceptedCmp3','AcceptedCmp4','AcceptedCmp5']]
df_pca = df_train[cols_pca]

scaler_pca = StandardScaler()
X_pca_scaled = scaler_pca.fit_transform(df_pca)

pca = PCA()
pca.fit(X_pca_scaled)
pcs_scores = pca.transform(X_pca_scaled)

# Loadings escalados (correlación variable-componente)
loadings = pca.components_.T * np.sqrt(pca.explained_variance_)

var1 = pca.explained_variance_ratio_[0] * 100
var2 = pca.explained_variance_ratio_[1] * 100

print(f"PC1 explica: {var1:.1f}%")
print(f"PC2 explica: {var2:.1f}%")
print(f"Acumulado:   {var1+var2:.1f}%")

# ── Biplot ────────────────────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(12, 9))

# — Observaciones coloreadas por nº de campañas aceptadas
campañas_aceptadas = df_campaigns[['AcceptedCmp1','AcceptedCmp2','AcceptedCmp3',
                                    'AcceptedCmp4','AcceptedCmp5']].sum(axis=1)
scatter = ax.scatter(pcs_scores[:, 0], pcs_scores[:, 1],
                     c=campañas_aceptadas, cmap='YlOrRd',
                     alpha=0.4, s=20, linewidths=0)
plt.colorbar(scatter, ax=ax, label='Nº campañas aceptadas', pad=0.01)

# — Flechas de loadings
scale = 3.5
feature_names = cols_pca  # ← usa las columnas filtradas

for i, feat in enumerate(feature_names):
    lx, ly = loadings[i, 0] * scale, loadings[i, 1] * scale
    ax.annotate("",
                xy=(lx, ly), xytext=(0, 0),
                arrowprops=dict(arrowstyle='->', color='#FF6B00',
                                lw=1.8, alpha=0.85))
    ax.text(lx * 1.07, ly * 1.07, feat,
            fontsize=8, color='#cc4400', fontweight='bold',
            ha='center', va='center')

# — Ejes y decoración
ax.axhline(0, linestyle='--', color='gray', alpha=0.4)
ax.axvline(0, linestyle='--', color='gray', alpha=0.4)
ax.set_xlabel(f'PC1 ({var1:.1f}% varianza)', fontsize=12)
ax.set_ylabel(f'PC2 ({var2:.1f}% varianza)', fontsize=12)
ax.set_title('Biplot PCA — Observaciones y Cargas',
             fontsize=14, fontweight='bold')
ax.grid(True, linestyle='--', alpha=0.3)
ax.spines[['top', 'right']].set_visible(False)

plt.tight_layout()
plt.show()
```

```text
PC1 explica: 32.0%
PC2 explica: 10.9%
Acumulado:   42.9%
```

![Salida de la celda 18](entradas/rna-no-supervisadas/marketing/celda18-1.jpg)

```python
from sklearn.cluster import KMeans, DBSCAN
from sklearn.metrics import silhouette_score

K = 2
CMAP = 'tab10'

# ════════════════════════════════════════════════════════════════════
# HELPERS
# ════════════════════════════════════════════════════════════════════

def plot_pca(ax, labels, title, noise=False):
    """Scatter en espacio PCA coloreado por cluster."""
    unique = sorted(set(labels))
    colors_c = plt.cm.get_cmap(CMAP)(np.linspace(0, 0.6, len(unique)))
    for k, col in zip(unique, colors_c):
        mask = labels == k
        lab  = f'Ruido (n={mask.sum()})' if (noise and k == -1) else f'Cluster {k} (n={mask.sum()})'
        c    = 'lightgray' if (noise and k == -1) else col
        ax.scatter(pcs_scores[mask, 0], pcs_scores[mask, 1],
                   c=[c], s=15, alpha=0.5, label=lab)
    ax.axhline(0, ls='--', color='gray', alpha=0.3)
    ax.axvline(0, ls='--', color='gray', alpha=0.3)
    ax.set_xlabel(f'PC1 ({var1:.1f}%)', fontsize=9)
    ax.set_ylabel(f'PC2 ({var2:.1f}%)', fontsize=9)
    ax.set_title(title, fontsize=11, fontweight='bold')
    ax.legend(fontsize=7, loc='best')
    ax.grid(True, ls='--', alpha=0.3)
    ax.spines[['top','right']].set_visible(False)

def plot_som(ax, labels, title, noise=False):
    """Scatter sobre el mapa SOM con jitter, coloreado por cluster."""
    umatrix = som.distance_map()
    im = ax.pcolor(umatrix.T, cmap='gist_yarg', alpha=0.2)
    plt.colorbar(im, ax=ax, label='Distancia')

    unique = sorted(set(labels))
    colors_c = plt.cm.get_cmap(CMAP)(np.linspace(0, 0.6, len(unique)))

    for k, col in zip(unique, colors_c):
        mask = labels == k
        if not np.any(mask):
            continue
        lab = f'Ruido (n={mask.sum()})' if (noise and k == -1) else f'Cluster {k} (n={mask.sum()})'
        c   = 'lightgray' if (noise and k == -1) else [col]

        ax.scatter(w_x[mask] + 0.5 + (np.random.rand(mask.sum()) - 0.5) * 0.8,
                   w_y[mask] + 0.5 + (np.random.rand(mask.sum()) - 0.5) * 0.8,
                   s=30, c=c, label=lab, alpha=0.7,
                   edgecolors='none')

    ax.set_xlim(0, 20); ax.set_ylim(0, 20)
    ax.legend(fontsize=7, loc='upper right', frameon=True, facecolor='white')
    ax.set_title(title, fontsize=11, fontweight='bold')
    ax.set_xlabel('Neurona X', fontsize=9)
    ax.set_ylabel('Neurona Y', fontsize=9)
    ax.grid(True, ls='--', alpha=0.3)

# ════════════════════════════════════════════════════════════════════
# DATOS BASE
# ════════════════════════════════════════════════════════════════════

# Pesos de las neuronas del SOM aplanados → (400, n_features)
neuron_weights = som.get_weights().reshape(-1, X_scaled.shape[1])  # 20×20 neuronas

# Índice de neurona por observación (para propagar etiquetas)
neuron_idx = np.array([w_x[i] * 20 + w_y[i] for i in range(len(w_x))])

# ════════════════════════════════════════════════════════════════════
# 1 · K-MEANS SOBRE PESOS DE NEURONAS
# ════════════════════════════════════════════════════════════════════
km_som = KMeans(n_clusters=K, random_state=42, n_init=20)
km_som.fit(neuron_weights)
neuron_labels_km = km_som.labels_                          # etiqueta por neurona
labels_km_som    = neuron_labels_km[neuron_idx]            # propagado a observaciones

sil_km_som = silhouette_score(X_scaled, labels_km_som)
print(f"[KM-SOM]  Silhouette: {sil_km_som:.3f}")

fig, axes = plt.subplots(1, 2, figsize=(14, 5))
fig.suptitle(f'K-Means sobre Pesos SOM  (K={K}, Sil={sil_km_som:.3f})',
             fontsize=13, fontweight='bold')
plot_pca(axes[0], labels_km_som, 'Espacio PCA')
plot_som(axes[1], labels_km_som, 'Espacio SOM')
plt.tight_layout(); plt.show()

# ════════════════════════════════════════════════════════════════════
# 2 · K-MEANS DIRECTAMENTE SOBRE OBSERVACIONES
# ════════════════════════════════════════════════════════════════════
km_obs = KMeans(n_clusters=K, random_state=42, n_init=20)
labels_km_obs = km_obs.fit_predict(X_scaled)

sil_km_obs = silhouette_score(X_scaled, labels_km_obs)
print(f"[KM-OBS]  Silhouette: {sil_km_obs:.3f}")

fig, axes = plt.subplots(1, 2, figsize=(14, 5))
fig.suptitle(f'K-Means sobre Observaciones  (K={K}, Sil={sil_km_obs:.3f})',
             fontsize=13, fontweight='bold')
plot_pca(axes[0], labels_km_obs, 'Espacio PCA')
plot_som(axes[1], labels_km_obs, 'Espacio SOM')
plt.tight_layout(); plt.show()

# ════════════════════════════════════════════════════════════════════
# 3 · DBSCAN SOBRE PESOS DE NEURONAS
# ════════════════════════════════════════════════════════════════════
db_som = DBSCAN(eps=0.52, min_samples=3)
neuron_labels_db  = db_som.fit_predict(neuron_weights)
labels_db_som     = neuron_labels_db[neuron_idx]

n_clusters_db_som = len(set(labels_db_som)) - (1 if -1 in labels_db_som else 0)
n_noise_db_som    = (labels_db_som == -1).sum()
print(f"[DB-SOM]  Clusters: {n_clusters_db_som}  |  Ruido: {n_noise_db_som}")

fig, axes = plt.subplots(1, 2, figsize=(14, 5))
fig.suptitle(f'DBSCAN sobre Pesos SOM  ({n_clusters_db_som} clusters, ruido={n_noise_db_som})',
             fontsize=13, fontweight='bold')
plot_pca(axes[0], labels_db_som, 'Espacio PCA', noise=True)
plot_som(axes[1], labels_db_som, 'Espacio SOM', noise=True)
plt.tight_layout(); plt.show()

# ════════════════════════════════════════════════════════════════════
# 4 · DBSCAN DIRECTAMENTE SOBRE OBSERVACIONES
# ════════════════════════════════════════════════════════════════════
db_obs = DBSCAN(eps=0.9, min_samples=5)
labels_db_obs = db_obs.fit_predict(X_scaled)

n_clusters_db_obs = len(set(labels_db_obs)) - (1 if -1 in labels_db_obs else 0)
n_noise_db_obs    = (labels_db_obs == -1).sum()
print(f"[DB-OBS]  Clusters: {n_clusters_db_obs}  |  Ruido: {n_noise_db_obs}")

fig, axes = plt.subplots(1, 2, figsize=(14, 5))
fig.suptitle(f'DBSCAN sobre Observaciones  ({n_clusters_db_obs} clusters, ruido={n_noise_db_obs})',
             fontsize=13, fontweight='bold')
plot_pca(axes[0], labels_db_obs, 'Espacio PCA', noise=True)
plot_som(axes[1], labels_db_obs, 'Espacio SOM', noise=True)
plt.tight_layout(); plt.show()
```

```text
[KM-SOM]  Silhouette: 0.201
```

![Salida de la celda 19](entradas/rna-no-supervisadas/marketing/celda19-1.jpg)

```text
[KM-OBS]  Silhouette: 0.195
```

![Salida de la celda 19](entradas/rna-no-supervisadas/marketing/celda19-2.jpg)

```text
[DB-SOM]  Clusters: 6  |  Ruido: 123
```

![Salida de la celda 19](entradas/rna-no-supervisadas/marketing/celda19-3.jpg)

```text
[DB-OBS]  Clusters: 12  |  Ruido: 83
```

![Salida de la celda 19](entradas/rna-no-supervisadas/marketing/celda19-4.jpg)

```python
# ════════════════════════════════════════════════════════════════════
# CONFIGURACIÓN
# ════════════════════════════════════════════════════════════════════
COSTE_CONTACTO = 3
BENEFICIO_ACEPTA = 11
y_response = df_campaigns['Response'].values

# ════════════════════════════════════════════════════════════════════
# HELPER: métricas de campaña
# ════════════════════════════════════════════════════════════════════
def metricas_campaña(mask, nombre):
    n_contactados  = mask.sum()
    n_aceptaron    = y_response[mask].sum()
    coste          = n_contactados * COSTE_CONTACTO
    beneficio      = n_aceptaron   * BENEFICIO_ACEPTA
    beneficio_neto = beneficio - coste
    tasa_conversion = n_aceptaron / n_contactados * 100 if n_contactados > 0 else 0

    print(f"\n{'─'*45}")
    print(f"  {nombre}")
    print(f"{'─'*45}")
    print(f"  Contactados   : {n_contactados:>6}  ({n_contactados/len(y_response)*100:.1f}% del total)")
    print(f"  Aceptaron     : {n_aceptaron:>6}  ({tasa_conversion:.1f}% conversión)")
    print(f"  Coste total   : {coste:>6} €")
    print(f"  Beneficio     : {beneficio:>6} €")
    print(f"  Beneficio neto: {beneficio_neto:>6} €")
    print(f"  ROI           : {(beneficio_neto/coste*100) if coste > 0 else 0:.1f}%")
    return beneficio_neto

# ════════════════════════════════════════════════════════════════════
# BASELINE: contactar a todos
# ════════════════════════════════════════════════════════════════════
print("\n" + "═"*45)
print("  BASELINE — Contactar a toda la base")
print("═"*45)
bn_baseline = metricas_campaña(np.ones(len(y_response), dtype=bool), "Todos los contactos")

# ════════════════════════════════════════════════════════════════════
# HELPER: mostrar distribución de un clustering y pedir etiqueta
# ════════════════════════════════════════════════════════════════════
def seleccionar_cluster(labels, nombre_modelo):
    print(f"\n{'═'*45}")
    print(f"  {nombre_modelo}")
    print(f"{'═'*45}")
    print(f"  {'Cluster':<10} {'N obs':>7}  {'% base':>7}  {'% Response=1':>13}")
    print(f"  {'─'*42}")

    unique = sorted([k for k in set(labels) if k != -1])
    for k in unique:
        mask = labels == k
        tasa = y_response[mask].mean() * 100
        print(f"  {k:<10} {mask.sum():>7}  {mask.sum()/len(labels)*100:>6.1f}%  {tasa:>12.1f}%")

    if -1 in labels:
        mask_noise = labels == -1
        tasa_noise = y_response[mask_noise].mean() * 100
        print(f"  {'ruido':<10} {mask_noise.sum():>7}  {mask_noise.sum()/len(labels)*100:>6.1f}%  {tasa_noise:>12.1f}%")

    eleccion = input(f"\n  ¿Qué cluster(s) usar para la campaña? (ej: 0  ó  0,2): ")
    clusters_elegidos = [int(x.strip()) for x in eleccion.split(',')]
    mask_final = np.isin(labels, clusters_elegidos)
    return mask_final, clusters_elegidos

# ════════════════════════════════════════════════════════════════════
# MODELOS
# ════════════════════════════════════════════════════════════════════
modelos_clustering = {
    'KM-SOM'  : labels_km_som,
    'KM-OBS'  : labels_km_obs,
    'DB-SOM'  : labels_db_som,
    'DB-OBS'  : labels_db_obs,
}

resultados = {'BASELINE': bn_baseline}

for nombre, labels in modelos_clustering.items():
    mask, elegidos = seleccionar_cluster(labels, nombre)
    bn = metricas_campaña(mask, f"{nombre} — Clusters {elegidos}")
    resultados[nombre] = bn

# ════════════════════════════════════════════════════════════════════
# COMPARATIVA FINAL
# ════════════════════════════════════════════════════════════════════
print("\n" + "═"*45)
print("  COMPARATIVA FINAL — Beneficio Neto")
print("═"*45)

max_bn = max(resultados.values())
for nombre, bn in resultados.items():
    barra  = '█' * int(max(0, bn) / max_bn * 30) if max_bn > 0 else ''
    mejor  = ' ◄ MEJOR' if bn == max_bn else ''
    vs_base = bn - bn_baseline
    signo   = '+' if vs_base >= 0 else ''
    print(f"  {nombre:<12} {bn:>7} €  {barra:<30}  ({signo}{vs_base} € vs baseline){mejor}")
```

```text

═════════════════════════════════════════════
  BASELINE — Contactar a toda la base
═════════════════════════════════════════════

─────────────────────────────────────────────
  Todos los contactos
─────────────────────────────────────────────
  Contactados   :   2240  (100.0% del total)
  Aceptaron     :    334  (14.9% conversión)
  Coste total   :   6720 €
  Beneficio     :   3674 €
  Beneficio neto:  -3046 €
  ROI           : -45.3%

═════════════════════════════════════════════
  KM-SOM
═════════════════════════════════════════════
  Cluster      N obs   % base   % Response=1
  ──────────────────────────────────────────
… (79 líneas omitidas) …
  ¿Qué cluster(s) usar para la campaña? (ej: 0  ó  0,2): -1,1,2,3,4,5,6,7,8,9,10,11

─────────────────────────────────────────────
  DB-OBS — Clusters [-1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
─────────────────────────────────────────────
  Contactados   :    494  (22.1% del total)
  Aceptaron     :    189  (38.3% conversión)
  Coste total   :   1482 €
  Beneficio     :   2079 €
  Beneficio neto:    597 €
  ROI           : 40.3%

═════════════════════════════════════════════
  COMPARATIVA FINAL — Beneficio Neto
═════════════════════════════════════════════
  BASELINE       -3046 €                                  (+0 € vs baseline)
  KM-SOM          -324 €                                  (+2722 € vs baseline)
  KM-OBS          -569 €                                  (+2477 € vs baseline)
  DB-SOM           521 €  ██████████████████████████      (+3567 € vs baseline)
  DB-OBS           597 €  ██████████████████████████████  (+3643 € vs baseline) ◄ MEJOR
```

```python
# ════════════════════════════════════════════════════════════════════
# MODELOS
# ════════════════════════════════════════════════════════════════════
modelos_clustering = {
    'KM-SOM'  : labels_km_som,
    'KM-OBS'  : labels_km_obs,
    'DB-SOM'  : labels_db_som,
    'DB-OBS'  : labels_db_obs,
}

resultados       = {'BASELINE': bn_baseline}
masks_guardadas  = {}                                        # ← AÑADIR

for nombre, labels in modelos_clustering.items():
    mask, elegidos = seleccionar_cluster(labels, nombre)
    masks_guardadas[nombre] = mask                           # ← AÑADIR
    bn = metricas_campaña(mask, f"{nombre} — Clusters {elegidos}")
    resultados[nombre] = bn
```

```text

═════════════════════════════════════════════
  KM-SOM
═════════════════════════════════════════════
  Cluster      N obs   % base   % Response=1
  ──────────────────────────────────────────
  0              878    39.2%          23.9%
  1             1362    60.8%           9.1%

  ¿Qué cluster(s) usar para la campaña? (ej: 0  ó  0,2): 0

─────────────────────────────────────────────
  KM-SOM — Clusters [0]
─────────────────────────────────────────────
  Contactados   :    878  (39.2% del total)
  Aceptaron     :    210  (23.9% conversión)
  Coste total   :   2634 €
  Beneficio     :   2310 €
  Beneficio neto:   -324 €
  ROI           : -12.3%
… (56 líneas omitidas) …
  5               22     1.0%          45.5%
  6               17     0.8%           5.9%
  7               49     2.2%          26.5%
  8               21     0.9%          85.7%
  9                6     0.3%          33.3%
  10               7     0.3%          42.9%
  11               7     0.3%          57.1%
  ruido           83     3.7%          45.8%

  ¿Qué cluster(s) usar para la campaña? (ej: 0  ó  0,2): -1,1,2,3,4,5,6,7,8,9,10,11

─────────────────────────────────────────────
  DB-OBS — Clusters [-1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
─────────────────────────────────────────────
  Contactados   :    494  (22.1% del total)
  Aceptaron     :    189  (38.3% conversión)
  Coste total   :   1482 €
  Beneficio     :   2079 €
  Beneficio neto:    597 €
  ROI           : 40.3%
```
