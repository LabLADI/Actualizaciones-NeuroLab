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
2. Aquí en GitHub, guarda la llave en el entorno de firma (ver abajo, **Aprobación antes de firmar**):
   **Settings → Environments → firmar-actualizaciones → Environment secrets → Add environment secret**.
   Nombre: `NL_LLAVE_ACT`. Valor: todo el contenido de ese archivo.
3. Copia la **llave pública** que muestra el emisor y pásala para ponerla en `edicion/llave-actualizaciones.txt`.

## Aprobación antes de firmar
GitHub no firma nada hasta que el dueño lo aprueba. Así, aunque alguien con permiso de escritura publique una versión
o edite `bloqueadas.txt`, el aviso no llega a las computadoras sin ese visto bueno. Se configura una sola vez:
1. **Settings → Environments → New environment**, nombre `firmar-actualizaciones`.
2. En ese entorno: **Required reviewers** → agrega la cuenta del dueño → **Save protection rules**.
3. **Deployment branches and tags** → **Selected branches and tags** → agrega `main`.
4. **Environment secrets** → agrega `NL_LLAVE_ACT` (el contenido de `neurolab-llave-actualizaciones.json`).
5. Después, borra el secreto viejo del repositorio: **Settings → Secrets and variables → Actions → NL_LLAVE_ACT → Remove**.
   Mientras siga ahí, cualquier otro flujo podría leer la llave sin aprobación.

## Cada versión
Cuando se lanza NeuroLab, se crea aquí una versión (Release) `v<versión>` con los instaladores. GitHub prepara la firma
y espera la aprobación: en la pestaña **Actions**, abre "Firmar aviso de actualizaciones" → **Review deployments** →
marca `firmar-actualizaciones` → **Approve and deploy**. También llega un correo de GitHub pidiendo la aprobación.
Una versión marcada como *pre-release* no se ofrece a nadie.

## Bloquear o desbloquear una licencia
Edita `bloqueadas.txt` (agrega o borra el renglón), guarda y aprueba la firma en **Actions**. En unas horas, las computadoras con internet quedan
en modo lectura (o se desbloquean). Nunca se bloquea a nadie por no tener internet.
