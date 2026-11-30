# Actualizaciones de NeuroLab

De aquí descargan las instalaciones de NeuroLab el aviso de versión nueva y la lista de licencias bloqueadas.
Las computadoras **solo descargan**: no envían datos del laboratorio.

## Qué hay aquí
- `neurolab.json`: el aviso **firmado**. Lo escribe GitHub solo; no se edita a mano.
- `bloqueadas.txt`: licencias desactivadas (folio o código de equipo, uno por renglón).
- Las versiones (pestaña **Releases**): cada una trae `NeuroLab-Instalador-<versión>.exe` y, si hay, el de Windows 8.1.
- `herramientas/firmar.mjs` y `.github/workflows/firmar.yml`: arman y firman el aviso.

## Una sola vez (lo hace el dueño)
1. Abre `edicion/emisor-licencias.html` (repositorio ladi-laboratorio) → **5. Llave de actualizaciones** → **Crear**.
   Guarda el archivo `neurolab-llave-actualizaciones.json` fuera de la computadora (USB) y **nunca lo subas**.
2. Aquí en GitHub: **Settings → Secrets and variables → Actions → New repository secret**.
   Nombre: `NL_LLAVE_ACT`. Valor: todo el contenido de ese archivo.
3. Copia la **llave pública** que muestra el emisor y pásala para ponerla en `edicion/llave-actualizaciones.txt`.

## Cada versión
Cuando se lanza NeuroLab, se crea aquí una versión (Release) `v<versión>` con los instaladores. GitHub firma el aviso solo.
Una versión marcada como *pre-release* no se ofrece a nadie.

## Bloquear o desbloquear una licencia
Edita `bloqueadas.txt` (agrega o borra el renglón) y guarda. En unas horas, las computadoras con internet quedan
en modo lectura (o se desbloquean). Nunca se bloquea a nadie por no tener internet.
