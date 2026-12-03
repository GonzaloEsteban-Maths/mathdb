<!-- etiquetas: contenedores, despliegue, MLOps -->

# Docker y Docker Compose

*Noviembre 2026 · Docencia Laner · Módulo 14 · [Carpeta en Drive](https://drive.google.com/drive/folders/1QUJbEaJ5GdJBs7VRdQkQaH4m0JDtchRs)*

Imágenes, contenedores, volúmenes y servicios sobre una máquina virtual con Ubuntu Server, de `docker run hello-world` a un proyecto de Compose con dos servicios que comparten un volumen. Es la base para desplegar después un entorno Hadoop.

## Materiales

| Material | Qué es |
|---|---|
| [Docker y Docker Compose: guía de prácticas](https://drive.google.com/file/d/1szkn2_aufZjw2beicLgrVWz6O4jBev4z/view) | PDF, 18 págs.: cuadro de comandos, prácticas guiadas y 11 ejercicios de comprobación |
| [Resumen de la clase](https://drive.google.com/file/d/12RPjbPYtElDr-l2_wXUvsrd1l0TnHOTT/view) | PDF, 3 págs.: lo que se hizo en el aula el 30 de noviembre, con los errores típicos |
| [UD00 - Conceptos generales](https://drive.google.com/file/d/1VbeLBRHoaNkatSSEaxiaRFH-1r074J54/view) | Apuntes de Big Data Aplicado (Josep Garcia Garcia): Linux, Bash, SSH y repaso de Docker |

## Ideas clave

**Tres niveles.** El equipo físico ejecuta la máquina virtual; dentro de ella, Docker ejecuta los contenedores, que **comparten el kernel** de la máquina virtual. Un contenedor no es una máquina virtual: una imagen de Ubuntu aporta archivos y herramientas, no un segundo sistema operativo.

![Arquitectura de la práctica: el navegador del equipo físico llega por un túnel SSH al puerto 8080 de la máquina virtual; allí el cliente docker habla con el daemon, que descarga imágenes de Docker Hub; en la red de Compose, el servicio herramientas llama a web por su nombre, y ambos montan el volumen contenido-web, web en solo lectura y herramientas en lectura y escritura](entradas/docker/arquitectura.svg)

*Esquema de la guía de prácticas (apartados 1.2, 3.2, 4.4 y 4.5). La guía no tiene figuras: el diagrama reúne sus tablas y su `compose.yaml`.*

**Cliente y daemon.** `docker run` no hace el trabajo: el cliente envía la orden al daemon (`dockerd`), que descarga la imagen del registro si falta, crea el contenedor y lo arranca. Que `docker --version` responda no prueba que el cliente llegue al daemon. Para usar Docker sin `sudo`, el usuario entra en el grupo `docker` (`usermod -aG docker "$USER"`, y volver a iniciar sesión), que equivale a ser administrador.

**Dockerfile, imagen y contenedor.** El Dockerfile es la receta (`FROM`, `WORKDIR`, `COPY`, `RUN`, `CMD`), la imagen es el resultado de `docker build -t aula-docker:1.0 .` y el contenedor es una instancia con su propia capa escribible. El punto final es el **contexto de construcción**: un `COPY` de un archivo que no está ahí hace fallar el *build*. Cambiar un archivo después no cambia la imagen; hay que reconstruirla.

**La imagen base importa.** En clase, el mismo script de Python ocupaba 374 MB sobre `fedora` y 200 MB sobre `python:3-slim`.

**Dónde viven los datos.**

| Ubicación | Al detener el contenedor | Al eliminarlo |
|---|---|---|
| Capa escribible | Se conserva | Se pierde |
| Volumen con nombre (`type=volume`) | Se conserva | Se conserva |
| Carpeta montada (`type=bind`) | Se conserva | Se conserva |

Un volumen lo gestiona Docker; un *bind mount* es una carpeta concreta de la máquina virtual, que se ve a la vez desde los dos lados (no es una copia como `COPY`).

**run, start y exec.** `run` crea un contenedor nuevo, `start` arranca uno detenido y `exec` lanza un proceso más en uno activo. Por eso salir de un `docker exec -it web-demo sh` no para Nginx: el proceso principal sigue vivo.

**Puertos.** `-p 127.0.0.1:8080:80` publica el puerto 80 del contenedor en el 8080 de la máquina virtual. El `localhost` del navegador del equipo físico es otro: para llegar hace falta un túnel SSH (`ssh -N -L 18080:127.0.0.1:8080 …`) o la redirección de puertos de VirtualBox.

## Docker Compose

Compose describe en `compose.yaml` cómo ejecutar los servicios: lo que en `docker run` son opciones pasa a ser configuración.

| `docker run` | `compose.yaml` |
|---|---|
| `nginx:stable` | `image: nginx:stable` |
| `-p 127.0.0.1:8080:80` | entrada en `ports` |
| `--mount …,readonly` | entrada en `volumes` terminada en `:ro` |
| `docker volume create` | `volumes` al nivel principal |
| `-e VARIABLE=valor` | `environment` |
| `-d` | `docker compose up -d` |

- **Red por nombre.** Compose crea una red en la que cada servicio se localiza por su nombre: desde `herramientas`, Nginx está en `http://web:80`, y `localhost` es el propio contenedor.
- **Volumen compartido.** Los dos servicios montan `contenido-web`: `herramientas` escribe la página y `web` la sirve sin poder modificarla.
- **`down` y `down -v`.** `down` borra contenedores y red, pero conserva los volúmenes con nombre; `down -v` también los borra, con sus datos.
- `depends_on` ordena el arranque, pero un contenedor iniciado no es una aplicación lista: para eso, `healthcheck` y `service_healthy`.

### Lo aprendido en clase

- `docker run -it -rm` falla: las opciones largas llevan dos guiones (`--rm`).
- `docker exec -it <id>` necesita un comando (`bash`, `sh`).
- `sudo cd` no funciona porque `cd` es interno de la shell: hay que usar `sudo su`.
- Una errata en la etiqueta (`lastest`) hace que Docker busque la imagen en Docker Hub.
- En Fedora no hay `apt-get`: se usa `dnf`.
