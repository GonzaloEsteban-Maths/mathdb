<!-- notebook -->
# Notebook: pruning_ccp_alpha

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1L_c00q4Rq59Uc6jDfSAUSSLuMU5NiEv7)*

## Post-Pruning con Cost Complexity Pruning (`ccp_alpha`)
Documentación oficial de skalearn:
https://scikit-learn.org/stable/auto_examples/tree/plot_cost_complexity_pruning.html

### Paso 1 — Obtener la ruta de alphas e impurezas

```python
import matplotlib.pyplot as plt
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)

clf = DecisionTreeClassifier(random_state=0)
path = clf.cost_complexity_pruning_path(X_train, y_train)
ccp_alphas, impurities = path.ccp_alphas, path.impurities

print(f"Número de alphas candidatos: {len(ccp_alphas)}")
print(f"Alpha mínimo: {ccp_alphas[0]:.5f}")
print(f"Alpha máximo: {ccp_alphas[-1]:.5f}")
```

```text
Número de alphas candidatos: 13
Alpha mínimo: 0.00000
Alpha máximo: 0.32730
```

### Paso 2 — Graficar Impureza vs Alpha

El último valor de `ccp_alphas` se elimina porque corresponde al árbol trivial con un solo nodo.

```python
fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(ccp_alphas[:-1], impurities[:-1], marker="o", drawstyle="steps-post")
ax.set_xlabel("effective alpha")
ax.set_ylabel("total impurity of leaves")
ax.set_title("Total Impurity vs effective alpha (training set)")
plt.tight_layout()
plt.show()
```

![Salida de la celda 5](entradas/arboles-ensembles/poda/celda5-1.png)

### Paso 3 — Entrenar un árbol por cada alpha

```python
clfs = []
for ccp_alpha in ccp_alphas:
    clf = DecisionTreeClassifier(random_state=0, ccp_alpha=ccp_alpha)
    clf.fit(X_train, y_train)
    clfs.append(clf)

print(
    "Number of nodes in the last tree is: {} with ccp_alpha: {:.5f}".format(
        clfs[-1].tree_.node_count, ccp_alphas[-1]
    )
)
```

```text
Number of nodes in the last tree is: 1 with ccp_alpha: 0.32730
```

### Paso 4 — Eliminar el árbol trivial y graficar Nodos / Profundidad vs Alpha

```python
# Eliminar el último árbol (1 solo nodo, inútil)
clfs       = clfs[:-1]
ccp_alphas = ccp_alphas[:-1]

node_counts = [clf.tree_.node_count for clf in clfs]
depth       = [clf.tree_.max_depth  for clf in clfs]

fig, ax = plt.subplots(2, 1, figsize=(8, 7))

ax[0].plot(ccp_alphas, node_counts, marker="o", drawstyle="steps-post")
ax[0].set_xlabel("alpha")
ax[0].set_ylabel("number of nodes")
ax[0].set_title("Number of nodes vs alpha")

ax[1].plot(ccp_alphas, depth, marker="o", drawstyle="steps-post")
ax[1].set_xlabel("alpha")
ax[1].set_ylabel("depth of tree")
ax[1].set_title("Depth vs alpha")

fig.tight_layout()
plt.show()
```

![Salida de la celda 9](entradas/arboles-ensembles/poda/celda9-1.png)

### Paso 5 — Accuracy train vs test para elegir el alpha óptimo

Se busca visualmente el alpha donde el **test accuracy es máximo** antes de que empiece a caer.

```python
train_scores = [clf.score(X_train, y_train) for clf in clfs]
test_scores  = [clf.score(X_test,  y_test)  for clf in clfs]

fig, ax = plt.subplots(figsize=(8, 4))
ax.set_xlabel("alpha")
ax.set_ylabel("accuracy")
ax.set_title("Accuracy vs alpha for training and testing sets")
ax.plot(ccp_alphas, train_scores, marker="o", label="train", drawstyle="steps-post")
ax.plot(ccp_alphas, test_scores,  marker="o", label="test",  drawstyle="steps-post")
ax.legend()
plt.tight_layout()
plt.show()
```

![Salida de la celda 11](entradas/arboles-ensembles/poda/celda11-1.png)

### Resultado final — Mejor alpha y modelo podado

```python
import numpy as np

best_idx   = np.argmax(test_scores)
best_alpha = ccp_alphas[best_idx]
best_clf   = clfs[best_idx]

print(f"Mejor ccp_alpha : {best_alpha:.5f}")
print(f"Nodos           : {best_clf.tree_.node_count}")
print(f"Profundidad     : {best_clf.tree_.max_depth}")
print(f"Train accuracy  : {best_clf.score(X_train, y_train):.4f}")
print(f"Test  accuracy  : {best_clf.score(X_test,  y_test):.4f}")
```

```text
Mejor ccp_alpha : 0.01144
Nodos           : 9
Profundidad     : 3
Train accuracy  : 0.9648
Test  accuracy  : 0.9371
```
