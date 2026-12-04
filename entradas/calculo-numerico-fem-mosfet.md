# Código MATLAB: MOSFET con elementos finitos

*Trabajo entregable del [tema 4: Elementos finitos](#calculo-numerico-fem) · [Informe](https://drive.google.com/file/d/1DYuO76CIMvSth7huRcFJLnR_QjjjzW2A/view) de Adriana García e Iratxe Fernández · [Carpeta en Drive](https://drive.google.com/drive/folders/14gPArvV3SgaXXrf2kaTd053r0CD4EK4l)*

El código del trabajo, ejecutado en MATLAB, y las gráficas que produce. El potencial y la corriente de un MOSFET simplificado se resuelven dos veces con el mismo *solver* de Poisson: con cuadriláteros bilineales (`Apartado1.m`) y con triángulos lineales (`Apartado2.m`).

Al ejecutarlo apareció un fallo en `XY_deriv_2D3N.m` que explica la diferencia del 50 % entre los dos tipos de elemento: con una sola línea corregida, los triángulos dan lo mismo que los cuadriláteros. El código de esta página y el de Drive ya llevan la corrección.

## Resultados

| Versión | $J_x$ medio en el canal | Diferencia |
|---|---|---|
| Cuadriláteros 2D4N (`Apartado1.m`) | 3,788 × 10⁹ A/m² | referencia |
| Triángulos 2D3N, código original (`Apartado2.m`) | 1,928 × 10⁹ A/m² | −49 % |
| Triángulos 2D3N con `XY_deriv_2D3N.m` corregido | 3,790 × 10⁹ A/m² | +0,06 % |

![Dominio del MOSFET mallado: sustrato p, fuente, drenador y canal n, y el óxido de puerta encima del canal, con los huecos laterales recortados](entradas/calculo-numerico-fem/mosfet/materiales.png)

*Geometría y materiales tras recortar los huecos: malla de 200 × 120 elementos.*

| Cuadriláteros | Triángulos, original | Triángulos, corregido |
|:---:|:---:|:---:|
| ![Potencial y flechas de corriente con cuadriláteros](entradas/calculo-numerico-fem/mosfet/cuadrilateros.png) | ![Potencial y flechas de corriente con triángulos, código original: el campo sale torcido en diagonal](entradas/calculo-numerico-fem/mosfet/triangulos-original.png) | ![Potencial y flechas de corriente con triángulos corregidos: igual que con cuadriláteros](entradas/calculo-numerico-fem/mosfet/triangulos-corregido.png) |
| ![Densidad de corriente a lo largo del canal con cuadriláteros](entradas/calculo-numerico-fem/mosfet/jx-cuadrilateros.png) | ![Densidad de corriente a lo largo del canal con triángulos originales: la mitad y asimétrica](entradas/calculo-numerico-fem/mosfet/jx-triangulos-original.png) | ![Densidad de corriente a lo largo del canal con triángulos corregidos](entradas/calculo-numerico-fem/mosfet/jx-triangulos-corregido.png) |

*Arriba, potencial (color) y densidad de corriente (flechas); abajo, $J_x$ a lo largo del canal. Con el código original el campo de los triángulos se tuerce en diagonal y la corriente baja a la mitad.*

### El fallo

`jacobian_2D3N.m` construye el jacobiano con las derivadas naturales por filas:

$$J = \begin{pmatrix} \partial x/\partial\xi & \partial y/\partial\xi \\ \partial x/\partial\eta & \partial y/\partial\eta \end{pmatrix}, \qquad \begin{pmatrix} \partial N/\partial\xi \\ \partial N/\partial\eta \end{pmatrix} = J \begin{pmatrix} \partial N/\partial x \\ \partial N/\partial y \end{pmatrix}$$

así que las derivadas reales son $J^{-1}\,\partial N/\partial\xi$. `XY_deriv_2D3N.m` usa `invJ'*nd`, que es $J^{-T}$. Las dos coinciden solo si $J$ es simétrica, y en los triángulos de esta malla no lo es: el triángulo $(0,0), (h,0), (h,h)$ tiene $J = \begin{pmatrix} h & 0 \\ h & h \end{pmatrix}$. Con $J^{-T}$ cada triángulo «conecta» los nodos de la diagonal en lugar de los de los catetos, y la rigidez deja de representar el laplaciano. La corrección es una línea:

```matlab
xyd = invJ*nd;   % en lugar de xyd = (invJ')*nd;
```

`XY_deriv_2D4N.m` tenía el error contrario: `jacobian_2D4N.m` devuelve el jacobiano traspuesto y la función usaba `invJ*nd`, cuando lo correcto es `invJ'*nd`. En los cuadriláteros de `box_mesh2D` no se notaba, porque en elementos rectangulares alineados con los ejes $J$ es diagonal, pero fallaría con cualquier malla deformada. También está corregido: los cuadriláteros dan el mismo resultado que antes y, en un elemento deformado con un potencial lineal, las dos funciones devuelven ahora el gradiente exacto.

## Código de cuadriláteros (2D4N)

Funciones del *solver* del profesor, con `box_mesh2D.m` generalizado a cualquier `nx`, y el script del trabajo.

### Apartado1.m

```matlab
clear; clc; close all;

%% FEM model - Electrical conductivity (Problem 2) using QUADS (2D4N)

%% ---------------- PREPROCESSING ----------------
% Dimensions [um] from statement
Lc = 0.3;  Ls = 0.1;  Ld = 0.1;
H  = 0.3;  Hc = 0.02; Hs = 0.1; Hd = 0.1; Hg = 0.05;

% Convert to meters
um = 1e-6;
Lc = Lc*um; Ls = Ls*um; Ld = Ld*um;
H  = H*um;  Hc = Hc*um; Hs = Hs*um; Hd = Hd*um; Hg = Hg*um;

L = Ls + Lc + Ld;
thick = 1.0; % en 2D suele ponerse 1 (espesor unitario). Si te piden, lo cambias.

% Mesh: importante refinar en Y porque Hc y Hg son finos
nx = 200; %200
ny = 120; %120
[nodeCoordinates, elementNodes] = box_mesh2D(L, H, nx, ny);

numnodes = size(nodeCoordinates,1);
[numelements, nNodeElem] = size(elementNodes);
nDof = 1;
nDofsGlobal = nDof*numnodes;

% Conductivities [Ohm^-1 m^-1]
kn = 300;
kp = 1;
kOx = 1e-6;


%%
% --- 1) Recorte: eliminar elementos en "void"
keepElem = true(numelements,1);

for e = 1:numelements
    nodes = elementNodes(e,:);
    xc = mean(nodeCoordinates(nodes,1));
    yc = mean(nodeCoordinates(nodes,2));

    inLeftVoid  = (xc <= Ls) && (yc >= (H - Hg));
    inRightVoid = (xc >= (Ls + Lc)) && (yc >= (H - Hg));

    if inLeftVoid || inRightVoid
        keepElem(e) = false;
    end
end

elementNodes = elementNodes(keepElem,:);
% actualiza numelements
numelements = size(elementNodes,1);

%% --- Compactar nodos usados (evita K singular y BCs en nodos "muertos") ---
usedNodes = unique(elementNodes(:));
map = zeros(size(nodeCoordinates,1),1);
map(usedNodes) = 1:length(usedNodes);

nodeCoordinates = nodeCoordinates(usedNodes,:);
elementNodes = map(elementNodes);

numnodes = size(nodeCoordinates,1);
nDofsGlobal = numnodes;   % 1 dof por nodo

% Recalcular x,y con los nodos compactados
x = nodeCoordinates(:,1);
y = nodeCoordinates(:,2);


%% --- 2) Asignación de materiales en el dominio recortado
% Material id: 1 -> p, 2 -> n, 3 -> Hg (óxido)
elementMat = ones(numelements,1);  % por defecto p

for e = 1:numelements
    nodes = elementNodes(e,:);
    xc = mean(nodeCoordinates(nodes,1));
    yc = mean(nodeCoordinates(nodes,2));

    % Óxido Hg SOLO sobre canal (como el dibujo)
    isOx = (xc >= Ls) && (xc <= (Ls + Lc)) && ...
           (yc >= (H - Hg)) && (yc <= H);

    % n laterales: suben hasta el escalón (H-Hg)
    isSourceN = (xc <= Ls) && (yc <= (H - Hg)) && (yc >= (H-Hs));
    isDrainN  = (xc >= (Ls + Lc)) && (yc <= (H - Hg)) && (yc >= (H-Hs));

    % puente n fino (Hc) bajo el óxido, solo en canal
    isBridgeN = (xc >= Ls) && (xc <= (Ls + Lc)) && ...
                (yc >= (H - Hg - Hc)) && (yc <= (H - Hg));

    if isOx
        elementMat(e) = 3;          % Hg prioridad máxima
    elseif isSourceN || isDrainN || isBridgeN
        elementMat(e) = 2;          % n
    else
        elementMat(e) = 1;          % p
    end
end

%% --- VISUAL CHECK: domain with voids + materials ---
figure(100); clf; hold on;

patch('Faces', elementNodes, 'Vertices', nodeCoordinates, ...
      'FaceVertexCData', elementMat, ...
      'FaceColor', 'flat', ...
      'EdgeColor', [0.6 0.6 0.6], 'LineWidth', 0.2);

axis equal; xlim([0 L]); ylim([0 H]);
xlabel('X [m]'); ylabel('Y [m]');
title('Materiales con recorte: p (1) / n (2) / Hg (3) + vacío lateral');

colormap([0.90 0.85 0.80;   % p
          0.20 0.60 0.95;   % n
          0.10 0.10 0.10]); % Hg
caxis([0.5 3.5]);
cb = colorbar; cb.Ticks=[1 2 3]; cb.TickLabels={'p','n','Hg'};

xline(Ls,'k--','LineWidth',1.2);
xline(Ls+Lc,'k--','LineWidth',1.2);
yline(H - Hg,'k--','LineWidth',1.2);
yline(H - Hg - Hc,'k--','LineWidth',1.2);

hold off;


%%

propMatlist(1).K = kp;
propMatlist(2).K = kn;
propMatlist(3).K = kOx;

%% ---------------- Boundary Conditions (Dirichlet) ----------------
Vs = 5; Vg = 10; Vd = 0;
tol = 1e-12;

x = nodeCoordinates(:,1);
y = nodeCoordinates(:,2);

% Source: borde izquierdo pero SOLO en el tramo vertical del bloque n
nodes_source = find( abs(x - 0) < tol & y >= (H - Hs - tol) & y <= (H - Hg + tol) );

% Drain: borde derecho en el tramo vertical del bloque n
nodes_drain  = find( abs(x - L) < tol & y >= (H - Hd - tol) & y <= (H - Hg + tol) );

% Gate: borde superior solo sobre el canal (encima del óxido)
nodes_gate   = find( abs(y - H) < tol & x >= (Ls - tol) & x <= (Ls + Lc + tol) );

prescribedVNodes = unique([nodes_source; nodes_drain; nodes_gate]);

Vpres = zeros(length(prescribedVNodes),1);
for i=1:length(prescribedVNodes)
    n = prescribedVNodes(i);
    if ismember(n, nodes_source)
        Vpres(i) = Vs;
    elseif ismember(n, nodes_drain)
        Vpres(i) = Vd;
    else
        Vpres(i) = Vg;
    end
end


%% ---------------- SOLVER ----------------
Kglob = zeros(nDofsGlobal);
V = zeros(nDofsGlobal,1);
F = zeros(nDofsGlobal,1); % no source term in Laplace: div(k grad V)=0

% Apply Dirichlet values in V
V(prescribedVNodes) = Vpres;

for e=1:numelements
    nodes = elementNodes(e,:);

    % xnod = [x1 y1 x2 y2 x3 y3 x4 y4]'
    xnod = zeros(8,1);
    xnod(1)=nodeCoordinates(nodes(1),1); 
    xnod(2)=nodeCoordinates(nodes(1),2);
    xnod(3)=nodeCoordinates(nodes(2),1); 
    xnod(4)=nodeCoordinates(nodes(2),2);
    xnod(5)=nodeCoordinates(nodes(3),1); 
    xnod(6)=nodeCoordinates(nodes(3),2);
    xnod(7)=nodeCoordinates(nodes(4),1); 
    xnod(8)=nodeCoordinates(nodes(4),2);

    propMat.K = propMatlist(elementMat(e)).K;

    Ke = element_stiffness_2D4N(propMat, xnod, 2) * thick;

    Kglob(nodes,nodes) = Kglob(nodes,nodes) + Ke;
end

% Enforce Dirichlet by reduction
F_bound = -Kglob * V;
activeDofs = setdiff(1:nDofsGlobal, prescribedVNodes);

Vred = Kglob(activeDofs,activeDofs) \ (F(activeDofs) + F_bound(activeDofs));
V(activeDofs) = Vred;

%% ---------------- POSTPROCESSING ----------------
% Compute element current density J = -k * grad(V) (at element center)
Jelem = zeros(numelements,2);   % [Jx Jy]
centers = zeros(numelements,2); % [xc yc]

for e=1:numelements
    nodes = elementNodes(e,:);
    xnod = zeros(8,1);
    xnod(1)=nodeCoordinates(nodes(1),1); 
    xnod(2)=nodeCoordinates(nodes(1),2);
    xnod(3)=nodeCoordinates(nodes(2),1); 
    xnod(4)=nodeCoordinates(nodes(2),2);
    xnod(5)=nodeCoordinates(nodes(3),1); 
    xnod(6)=nodeCoordinates(nodes(3),2);
    xnod(7)=nodeCoordinates(nodes(4),1); 
    xnod(8)=nodeCoordinates(nodes(4),2);

    xc = mean(nodeCoordinates(nodes,1));
    yc = mean(nodeCoordinates(nodes,2));
    centers(e,:) = [xc yc];

    % gradient at natural center (xi=0, eta=0)
    dN_xy = XY_deriv_2D4N([0 0], xnod);   % 2x4: [dNi/dx; dNi/dy]
    gradV = dN_xy * V(nodes);             % 2x1 [dV/dx; dV/dy]

    k = propMatlist(elementMat(e)).K;
    J = -k * gradV; % [Jx; Jy]
    Jelem(e,:) = J.';
end

%% ---------------- VISUALIZATION ----------------

% 1. Mapa de Voltaje
figure(1);
patch('Faces', elementNodes, 'Vertices', nodeCoordinates, ...
      'FaceVertexCData', V, 'FaceColor', 'interp', 'EdgeColor', 'none');
title('Voltage V (QUAD 2D4N) - MOSFET');
xlabel('X [m]'); ylabel('Y [m]');
colorbar; axis equal; xlim([0 L]); ylim([0 H]);


% 2. Voltaje + Flechas de Corriente
figure(2);
patch('Faces', elementNodes, 'Vertices', nodeCoordinates, ...
      'FaceVertexCData', V, 'FaceColor', 'interp', 'EdgeColor', 'none');
hold on;
step = max(1, round(numelements/2000)); % submuestreo para que no se sature
quiver(centers(1:step:end,1), centers(1:step:end,2), ...
       Jelem(1:step:end,1), Jelem(1:step:end,2), 1.0, 'k');
title('Voltage V + Current density J (arrows)');
xlabel('X [m]'); ylabel('Y [m]');
axis equal; xlim([0 L]); ylim([0 H]);
hold off;

%% ---------------- CURRENT DENSITY ALONG CHANNEL----------------
y1 = (H - Hg - Hc);   % abajo del canal n (bridge)
y2 = (H - Hg);        % arriba del canal n (justo bajo el óxido)
idx = find( centers(:,2) >= y1 & centers(:,2) <= y2  );


xch = centers(idx,1);
Jxch = Jelem(idx,1);

% Bin en X para suavizar
nbins = 30;
edges = linspace(Ls, Ls+Lc, nbins+1);
xbin = zeros(nbins,1);
Jbin = zeros(nbins,1);

for b=1:nbins
    inb = (xch >= edges(b)) & (xch < edges(b+1));
    xbin(b) = 0.5*(edges(b)+edges(b+1));
    if any(inb)
        Jbin(b) = mean(Jxch(inb));
    else
        Jbin(b) = NaN;
    end
end

figure;
plot(xbin, Jbin, 'LineWidth', 1.5);
grid on;
title('J_x a lo largo del canal (promedio por bins)');
xlabel('x [m]'); ylabel('J_x [A/m^2]');

fprintf('Canal Jx (bins): mean=%.4e, min=%.4e, max=%.4e [A/m^2]\n', ...
        mean(Jbin,'omitnan'), min(Jbin,[],'omitnan'), max(Jbin,[],'omitnan'));
```

### box_mesh2D.m

```matlab
function [nodeCoordinates,elementNodes]=box_mesh2D(Lx,Ly,nx,ny)
dx=Lx/nx;
dy=Ly/ny;
nodeCoordinates=zeros((nx+1)*(ny+1),2);
elementNodes=[];
inod=0;
for j=1:ny+1
    for i=1:nx+1
        inod=inod+1;
        nodeCoordinates(inod,:)=[(i-1)*dx,(j-1)*dy];
    end
end

ielem=0;
for j=1:ny
    for i=1:nx
        ielem=ielem+1;
        % MODIFICADO: Se reemplaza 101 por (nx+1) para que funcione con cualquier número de elementos
        elementNodes(ielem,:)=[(j-1)*(nx+1)+i,(j-1)*(nx+1)+i+1,j*(nx+1)+i+1,j*(nx+1)+i];
    end
end
```

### element_stiffness_2D4N.m

```matlab
%% Computation of Element stiffness matrix
function stiff_elem=element_stiffness_2D4N(propMat,xnod,npoints)
%% propMat is a structure containing k
%% xnod are the nodal coordinates
%% npoints are the number of Gauss points
k=propMat.K;
if npoints==1
	w(1)=2;
	xi(1)=0.;
elseif npoints==2
	w(1)=1.;
	w(2)=1.;
	xi(1)=- 0.577350269189626;
	xi(2)=-xi(1);
elseif npoints==3
	w(1)=  0.888888888888889;
	w(2)=0.555555555555556;
	w(3)=w(2);
	xi(1)=0.;
	xi(2)=- 0.774596669241483;
	xi(3)=-xi(2);
end

integral=zeros(4,4);

% Gauss sumation
for i=1:npoints
	for j=1:npoints
		B=XY_deriv_2D4N([ xi(i) xi(j)],xnod);
		fun=-k*B'*B;
		detJac=det(jacobian_2D4N([xi(i) xi(j)],xnod));
		integral=integral+fun*detJac*w(i)*w(j);
	end
end
stiff_elem=integral;
return
end
```

### jacobian_2D4N.m

```matlab
function jaco=jacobian_2D4N(xi,xnod)
%% xi is a vector containing position is natural coordinates
%% xnod are the nodal coordinates
	jaco=zeros(2,2);
	d1_Phi1=-.25*(1-xi(2));
	d2_Phi1=-.25*(1-xi(1));
	d1_Phi2=.25*(1-xi(2));
	d2_Phi2=-.25*(1+xi(1));
	d1_Phi3=.25*(1+xi(2));
	d2_Phi3=.25*(1+xi(1));
	d1_Phi4=-.25*(1+xi(2));
	d2_Phi4=.25*(1-xi(1));
	jaco(1,1)=[d1_Phi1 0 d1_Phi2 0 d1_Phi3 0 d1_Phi4 0]*xnod;
	jaco(2,1)=[0 d1_Phi1 0 d1_Phi2 0 d1_Phi3 0 d1_Phi4]*xnod;
	jaco(1,2)=[d2_Phi1 0 d2_Phi2 0 d2_Phi3 0 d2_Phi4 0]*xnod;
	jaco(2,2)=[0 d2_Phi1 0 d2_Phi2 0 d2_Phi3 0 d2_Phi4 ]*xnod;
	return
	end
```

### natural_deriv_2D4N.m

```matlab
function nd=natural_deriv_2D4N(xi)

    	d1_Phi1=-.25*(1-xi(2));
	    d2_Phi1=-.25*(1-xi(1));
    	d1_Phi2=.25*(1-xi(2));
    	d2_Phi2=-.25*(1+xi(1));
    	d1_Phi3=.25*(1+xi(2));
	    d2_Phi3=.25*(1+xi(1));
    	d1_Phi4=-.25*(1+xi(2));
    	d2_Phi4=.25*(1-xi(1));

	nd=[d1_Phi1 d1_Phi2 d1_Phi3 d1_Phi4 ;
           d2_Phi1 d2_Phi2 d2_Phi3 d2_Phi4];

return
end
```

### XY_deriv_2D4N.m

```matlab
function xyd=XY_deriv_2D4N(xi,xnod)
J=jacobian_2D4N(xi,xnod);
invJ=inv(J);
nd=natural_deriv_2D4N(xi);
% jacobian_2D4N devuelve J traspuesto (derivadas por columnas): [dN/dx; dN/dy] = inv(J')*nd
xyd=invJ'*nd;
return
end
```

## Código de triángulos (2D3N)

Las funciones nuevas para el triángulo lineal y el script del trabajo. `XY_deriv_2D3N.m` ya lleva la corrección descrita arriba.

### Apartado2.m

```matlab
clear; clc; close all;

%% FEM model - Electrical conductivity (Problem 2) using TRIANGLES (2D3N)

%% ---------------- PREPROCESSING ----------------

Lc = 0.3;  Ls = 0.1;  Ld = 0.1;
H  = 0.3;  Hc = 0.02; Hs = 0.1; Hd = 0.1; Hg = 0.05;

% Convert to meters
um = 1e-6;
Lc = Lc*um; Ls = Ls*um; Ld = Ld*um;
H  = H*um;  Hc = Hc*um; Hs = Hs*um; Hd = Hd*um; Hg = Hg*um;

L = Ls + Lc + Ld;
thick = 1.0; % Espesor unitario

% Mesh Parameters
% Ajustamos nx/ny para mantener buena relación de aspecto.
% Al dividir cuadrados en triángulos, la densidad de elementos se duplica.
nx = 200; 
ny = 120; 

% --- GENERACIÓN DE MALLA TRIANGULAR (T3) ---
[nodeCoordinates, elementNodes] = box_mesh2D_T3(L, H, nx, ny);

numnodes = size(nodeCoordinates,1);
[numelements, nNodeElem] = size(elementNodes); % nNodeElem debe ser 3
nDof = 1;
nDofsGlobal = nDof*numnodes;

kn = 300;
kp = 1;
kOx = 1e-6;

%% --- 1) Recorte: eliminar elementos en "void" ---
% La lógica es idéntica geométricamente, pero calculamos el centroide de triángulos.
keepElem = true(numelements,1);

for e = 1:numelements
    nodes = elementNodes(e,:);
    % Centroide del triángulo
    xc = mean(nodeCoordinates(nodes,1));
    yc = mean(nodeCoordinates(nodes,2));
    
    % Definición de zonas vacías (arriba a la izq y arriba a la der)
    inLeftVoid  = (xc <= Ls) && (yc >= (H - Hg));
    inRightVoid = (xc >= (Ls + Lc)) && (yc >= (H - Hg));
    
    if inLeftVoid || inRightVoid
        keepElem(e) = false;
    end
end

elementNodes = elementNodes(keepElem,:);
numelements = size(elementNodes,1); % Actualizar número de elementos

%% --- Compactar nodos usados ---
% Eliminar nodos que quedaron "flotando" en el vacío para evitar singularidad en K
usedNodes = unique(elementNodes(:));
map = zeros(size(nodeCoordinates,1),1);
map(usedNodes) = 1:length(usedNodes);

nodeCoordinates = nodeCoordinates(usedNodes,:);
elementNodes = map(elementNodes);

numnodes = size(nodeCoordinates,1);
nDofsGlobal = numnodes;   % 1 dof por nodo

% Recalcular x,y con los nodos compactados
x = nodeCoordinates(:,1);
y = nodeCoordinates(:,2);

%% --- 2) Asignación de materiales en el dominio recortado ---
% Material id: 1 -> p, 2 -> n, 3 -> Hg (óxido)
elementMat = ones(numelements,1);  % por defecto p

for e = 1:numelements
    nodes = elementNodes(e,:);
    xc = mean(nodeCoordinates(nodes,1));
    yc = mean(nodeCoordinates(nodes,2));
    
    
    % Óxido Hg SOLO sobre canal
    isOx = (xc >= Ls) && (xc <= (Ls + Lc)) && ...
           (yc >= (H - Hg)) && (yc <= H);
       
    % Zonas n laterales (Source y Drain)
    isSourceN = (xc <= Ls) && (yc <= (H - Hg)) && (yc >= (H-Hs));
    isDrainN  = (xc >= (Ls + Lc)) && (yc <= (H - Hg)) && (yc >= (H-Hs));
    
    % Puente n fino (Hc) bajo el óxido (canal)
    isBridgeN = (xc >= Ls) && (xc <= (Ls + Lc)) && ...
                (yc >= (H - Hg - Hc)) && (yc <= (H - Hg));
    
    if isOx
        elementMat(e) = 3;          % Hg prioridad máxima
    elseif isSourceN || isDrainN || isBridgeN
        elementMat(e) = 2;          % n
    else
        elementMat(e) = 1;          % p
    end
end


% Lista de propiedades para acceso rápido
propMatlist(1).K = kp;
propMatlist(2).K = kn;
propMatlist(3).K = kOx;

%% ---------------- Boundary Conditions (Dirichlet) ----------------
Vs = 5; Vg = 10; Vd = 0;
tol = 1e-12;

x = nodeCoordinates(:,1);
y = nodeCoordinates(:,2);

% Source: borde izquierdo (solo contacto n)
nodes_source = find( abs(x - 0) < tol & y >= (H - Hs - tol) & y <= (H - Hg + tol) );
% Drain: borde derecho (solo contacto n)
nodes_drain  = find( abs(x - L) < tol & y >= (H - Hd - tol) & y <= (H - Hg + tol) );
% Gate: borde superior (sobre óxido)
nodes_gate   = find( abs(y - H) < tol & x >= (Ls - tol) & x <= (Ls + Lc + tol) );

prescribedVNodes = unique([nodes_source; nodes_drain; nodes_gate]);
Vpres = zeros(length(prescribedVNodes),1);

for i=1:length(prescribedVNodes)
    n = prescribedVNodes(i);
    if ismember(n, nodes_source)
        Vpres(i) = Vs;
    elseif ismember(n, nodes_drain)
        Vpres(i) = Vd;
    else
        Vpres(i) = Vg;
    end
end

%% ---------------- SOLVER ----------------
Kglob = sparse(nDofsGlobal, nDofsGlobal); % Recomendado usar sparse
V = zeros(nDofsGlobal,1);
F = zeros(nDofsGlobal,1); 

% Aplicar valores iniciales de Dirichlet en vector solución (opcional, visual)
V(prescribedVNodes) = Vpres;

fprintf('Ensamblando matriz de rigidez (T3)...\n');

for e=1:numelements
    nodes = elementNodes(e,:); % [n1 n2 n3]
    
    % Construcción vector coordenadas: [x1 y1 x2 y2 x3 y3]
    xnod = [nodeCoordinates(nodes(1),1), nodeCoordinates(nodes(1),2), ...
            nodeCoordinates(nodes(2),1), nodeCoordinates(nodes(2),2), ...
            nodeCoordinates(nodes(3),1), nodeCoordinates(nodes(3),2)];
    
    % Propiedad material
    propMat = propMatlist(elementMat(e));
    
    % Cálculo rigidez elemental T3 (1 punto de Gauss es suficiente para T3 lineal)
    % Usamos npoints=1 para rapidez, o 3 para consistencia. 
    Ke = element_stiffness_2D3N(propMat, xnod, 1) * thick;
    
    % Ensamblaje
    Kglob(nodes,nodes) = Kglob(nodes,nodes) + Ke;
end

% Enforce Dirichlet by reduction
F_bound = -Kglob * V; 
activeDofs = setdiff(1:nDofsGlobal, prescribedVNodes);

Vred = Kglob(activeDofs,activeDofs) \ (F(activeDofs) + F_bound(activeDofs));
V(activeDofs) = Vred;

%% ---------------- POSTPROCESSING ----------------

Jelem = zeros(numelements,2);   % [Jx Jy]
centers = zeros(numelements,2); % [xc yc]

for e=1:numelements
    nodes = elementNodes(e,:);
    
    % Coordenadas nodales
    xnod = [nodeCoordinates(nodes(1),1), nodeCoordinates(nodes(1),2), ...
            nodeCoordinates(nodes(2),1), nodeCoordinates(nodes(2),2), ...
            nodeCoordinates(nodes(3),1), nodeCoordinates(nodes(3),2)];
    
    xc = mean(nodeCoordinates(nodes,1));
    yc = mean(nodeCoordinates(nodes,2));
    centers(e,:) = [xc yc];
    
    % Gradiente V
    % Usamos el baricentro
    xi_center = [1/3, 1/3]; 
    dN_xy = XY_deriv_2D3N(xi_center, xnod); % Devuelve matriz B (2x3)
    
    V_elem = V(nodes); % Vector 3x1
    
    gradV = dN_xy * V_elem; % [dV/dx; dV/dy]
    
    k = propMatlist(elementMat(e)).K;
    J = -k * gradV; % Ley de Ohm J = -k * grad V
    
    Jelem(e,:) = J.';
end

%% ---------------- VISUALIZATION ----------------

% 1. Mapa de Voltaje
figure(1);
patch('Faces', elementNodes, 'Vertices', nodeCoordinates, ...
      'FaceVertexCData', V, 'FaceColor', 'interp', 'EdgeColor', 'none');
title('Voltage V (Triangle T3) - MOSFET');
xlabel('X [m]'); ylabel('Y [m]');
colorbar; axis equal; xlim([0 L]); ylim([0 H]);
hold on;
% Dibujar lineas de referencia material
xline(Ls,'k--'); xline(Ls+Lc,'k--');
yline(H-Hg,'k--');
hold off;

% 2. Voltaje + Flechas de Corriente
figure(2);
patch('Faces', elementNodes, 'Vertices', nodeCoordinates, ...
      'FaceVertexCData', V, 'FaceColor', 'interp', 'EdgeColor', 'none');
hold on;

% Submuestreo para las flechas (demasiados elementos saturan la imagen)
step = max(1, round(numelements/2000)); 
quiver(centers(1:step:end,1), centers(1:step:end,2), ...
       Jelem(1:step:end,1), Jelem(1:step:end,2), 1.5, 'k');

title('Voltage V + Current Density J (T3)');
xlabel('X [m]'); ylabel('Y [m]');
axis equal; xlim([0 L]); ylim([0 H]);
hold off;


%% ---------------- CURRENT DENSITY ALONG CHANNEL----------------
y1 = (H - Hg - Hc);   % abajo del canal n (bridge)
y2 = (H - Hg);        % arriba del canal n (justo bajo el óxido)
idx = find( centers(:,2) >= y1 & centers(:,2) <= y2  );


xch = centers(idx,1);
Jxch = Jelem(idx,1);

% Bin en X para suavizar
nbins = 30;
edges = linspace(Ls, Ls+Lc, nbins+1);
xbin = zeros(nbins,1);
Jbin = zeros(nbins,1);

for b=1:nbins
    inb = (xch >= edges(b)) & (xch < edges(b+1));
    xbin(b) = 0.5*(edges(b)+edges(b+1));
    if any(inb)
        Jbin(b) = mean(Jxch(inb));
    else
        Jbin(b) = NaN;
    end
end

figure;
plot(xbin, Jbin, 'LineWidth', 1.5);
grid on;
title('J_x a lo largo del canal (promedio por bins)');
xlabel('x [m]'); ylabel('J_x [A/m^2]');

fprintf('Canal Jx (bins): mean=%.4e, min=%.4e, max=%.4e [A/m^2]\n', ...
        mean(Jbin,'omitnan'), min(Jbin,[],'omitnan'), max(Jbin,[],'omitnan'));
```

### box_mesh2D_T3.m

```matlab
function [nodeCoordinates, elementNodes] = box_mesh2D_T3(Lx, Ly, nx, ny)
% Mallado regular de un rectángulo Lx x Ly con nx x ny celdas
% Genera elementos triangulares lineales (T3) dividiendo cada celda en 2 triángulos
%
% nodeCoordinates: ( (nx+1)*(ny+1) ) x 2
% elementNodes: (2*nx*ny) x 3   (CCW)

dx = Lx/nx;
dy = Ly/ny;

% --- NODOS ---
nodeCoordinates = zeros((nx+1)*(ny+1), 2);
inod = 0;
for j = 1:(ny+1)
    for i = 1:(nx+1)
        inod = inod + 1;
        nodeCoordinates(inod,:) = [(i-1)*dx, (j-1)*dy];
    end
end

% --- ELEMENTOS TRIANGULARES ---
% 2 triángulos por celda
elementNodes = zeros(2*nx*ny, 3);
ielem = 0;

for j = 1:ny
    for i = 1:nx

        % Índices de los 4 nodos del cuadrado (Q4) en CCW:
        % n1 -- n2
        % |     |
        % n4 -- n3   (ojo: aquí uso convención típica para dividir)
        n1 = (j-1)*(nx+1) + i;
        n2 = n1 + 1;
        n4 = j*(nx+1) + i;
        n3 = n4 + 1;

        % División por diagonal n1-n3:
        % Triángulo 1: (n1, n2, n3)
        ielem = ielem + 1;
        elementNodes(ielem,:) = [n1, n2, n3];

        % Triángulo 2: (n1, n3, n4)
        ielem = ielem + 1;
        elementNodes(ielem,:) = [n1, n3, n4];
    end
end
end
```

### element_stiffness_2D3N.m

```matlab
%% Computation of Element stiffness matrix (T3)
function stiff_elem = element_stiffness_2D3N(propMat, xnod, npoints)
%% propMat: structure containing K (conductivity/diffusivity)
%% xnod   : nodal coordinates vector [x1 y1 x2 y2 x3 y3]
%% npoints: 1 o 3 (puntos de Gauss para triángulo)

k = propMat.K;

% --- Puntos de Gauss en triángulo de referencia (xi, eta) ---
% Triángulo natural: xi >= 0, eta >= 0, xi+eta <= 1
if npoints == 1
    % Baricentro
    gp = [1/3, 1/3];
    w  = 1/2;            % área del triángulo de referencia
elseif npoints == 3
    % Regla simétrica de 3 puntos
    gp = [1/6, 1/6;
          2/3, 1/6;
          1/6, 2/3];
    w  = (1/6) * ones(3,1); % suma = 1/2
else
    error('Para T3 usa npoints = 1 o 3.');
end

integral = zeros(3,3);

% Cuadratura de gauss
for g = 1:size(gp,1)
    xi_eta = gp(g,:);

    % B 
    B = XY_deriv_2D3N(xi_eta, xnod);

    % Integrando (misma convención que tu Q4)
    fun = -k * (B' * B);     % (3x3)

    detJac = det(jacobian_2D3N(xi_eta, xnod));

    integral = integral + fun * detJac * w(g);
end

stiff_elem = integral;
end
```

### jacobian_2D3N.m

```matlab
function J = jacobian_2D3N(~, xnod)
% Jacobiano 2x2 para triángulo lineal (T3)
% xnod = [x1 y1 x2 y2 x3 y3] (puede venir 1x6 o 6x1)

    xnod = xnod(:); 

    % Coordenadas nodales
    x = [xnod(1); xnod(3); xnod(5)];
    y = [xnod(2); xnod(4); xnod(6)];

    % Derivadas naturales (constantes)
    dN_dxi  = [-1;  1;  0];
    dN_deta = [-1;  0;  1];

    % Jacobiano
    J = [dN_dxi.'  * x,   dN_dxi.'  * y;
         dN_deta.' * x,   dN_deta.' * y];
end
```

### natural_deriv_2D3N.m

```matlab
function nd=natural_deriv_2D3N(xi)
    % Derivadas de las funciones de forma del triangulo lineal
    % N1 = 1 - xi - eta
    % N2 = xi
    % N3 = eta
    
    % Derivadas respecto a xi (d1)
    d1_Phi1 = -1;
    d1_Phi2 =  1;
    d1_Phi3 =  0;
    
    % Derivadas respecto a eta (d2)
    d2_Phi1 = -1;
    d2_Phi2 =  0;
    d2_Phi3 =  1;
    
    % Montamos la matriz (2 filas x 3 nodos)
    nd=[d1_Phi1 d1_Phi2 d1_Phi3;
        d2_Phi1 d2_Phi2 d2_Phi3];
return
end
```

### XY_deriv_2D3N.m

```matlab
function xyd=XY_deriv_2D3N(xi,xnod)
    % 1. Obtenemos Jacobiano
    J = jacobian_2D3N(xi,xnod);
    
    % 2. Inversa del Jacobiano
    invJ = inv(J);
    
    % 3. Derivadas naturales
    nd = natural_deriv_2D3N(xi);
    
    % 4. Regla de la cadena: [dN/dxi; dN/deta] = J*[dN/dx; dN/dy], con J por filas
    %    (jacobian_2D3N), así que [dN/dx; dN/dy] = inv(J)*nd, sin trasponer
    xyd = invJ*nd;
return
end
```
