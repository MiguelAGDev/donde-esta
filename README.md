# ¿Dónde está?

**Lost & Found del Tec Laguna.** Plataforma para reportar objetos perdidos y encontrados en el campus del Instituto Tecnológico de La Laguna, reclamarlos y que el admin cierre cada caso cuando el objeto vuelve con su dueño.

> Proyecto #17 · Desarrollo Web FullStack I · ITL (TecNM) · Proyecto escolar, no oficial del Tec Laguna.

| Capa | Tecnología |
|---|---|
| Base de datos | MongoDB local + Mongoose |
| API | Node.js 22+ · Express 5 (ESM) |
| Frontend | React 19 · Vite · React Router · Tailwind CSS 4 · Motion · lucide-react |
| Auth | Registro por número de control con verificación por correo, bcrypt, JWT, roles `usuario` / `admin` |
| Producción | OCI (Rocky Linux) · MongoDB · PM2 · Nginx |

---

## Estructura

```
donde-esta/
├── backend/
│   ├── src/
│   │   ├── app.js · server.js
│   │   ├── config/        (env, conexión a Mongo)
│   │   ├── constants/     (catálogos, mensajes)
│   │   ├── controllers/   (auth, objetos, health)
│   │   ├── middleware/    (auth, notFound, errorHandler)
│   │   ├── models/        (Objeto, Usuario, Alumno)
│   │   ├── routes/
│   │   ├── seed/          (datos de ejemplo)
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── main.jsx · router.jsx · Raiz.jsx
│   │   ├── components/    (layout, ui, objetos, RutaProtegida)
│   │   ├── context/       (sesión, toasts, tema claro/oscuro)
│   │   ├── hooks/
│   │   ├── labels/es.json (todos los textos de la plataforma)
│   │   ├── pages/         (Inicio, Objetos, Detalle, alta/edición, Mis reportes, Panel admin, login…)
│   │   ├── services/api.js (única puerta a la API)
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── docs/donde-esta.postman_collection.json
└── README.md
```

---

## Instalación local

**Requisitos:** Node.js 22 o superior, MongoDB corriendo en `127.0.0.1:27017`.

```bash
git clone https://github.com/MiguelAGDev/donde-esta.git
cd donde-esta/backend
cp .env.example .env        # en Windows: copy .env.example .env
```

Edita `backend/.env` y define como mínimo `JWT_SECRET`, `ADMIN_PASSWORD` y `DEMO_PASSWORD` (mínimo 8 caracteres con letra y número).

```bash
npm install
npm run seed     # padrón ficticio, admin, usuario demo y objetos de ejemplo
npm run dev      # API en http://localhost:3000/api (se reinicia al guardar)
```

Comprobar: `curl http://localhost:3000/api/health` → `{"ok":true,"db":"conectada",...}`

| Script | Qué hace |
|---|---|
| `npm run dev` | API con recarga automática |
| `npm start` | API (producción / PM2) |
| `npm run seed` | Carga o actualiza padrón y usuarios; inserta objetos solo si no hay |
| `npm run seed:reset` | Borra objetos, usuarios y padrón, y recarga todo |
| `npm test` | Corre las pruebas de la API con Newman (ver abajo) |

**Correo de verificación:** con `SMTP_USER` y `SMTP_PASS` vacíos y `NODE_ENV=development`, el código de 6 dígitos se imprime en la consola de la API. Para enviar correos reales se usa una cuenta Gmail con [contraseña de aplicación](https://myaccount.google.com/apppasswords).

**Padrón y cuentas locales:** crea `backend/seed.local.json` (**no se sube a Git**) y vuelve a correr el seed. `alumnos` agrega personas al padrón (p. ej. los integrantes del equipo); `cuentas` crea cuentas ya verificadas con la contraseña que pongas ahí:

```json
{
  "alumnos": [ { "numeroControl": "NN13NNNN", "nombre": "Nombre Apellido", "carrera": "Ing. en Sistemas Computacionales" } ],
  "cuentas": {
    "admins":  [ { "usuario": "ADMIN00", "password": "…" } ],
    "alumnos": [ { "numeroControl": "NN13NNNN", "password": "…" } ]
  }
}
```

Si un admin del archivo se llama igual que `ADMIN_USUARIO`, su contraseña pasa a ser la del archivo.

### Pruebas (Newman)

```bash
cd backend
npm test
```

Solo necesita MongoDB corriendo. `tests/run.js`:

1. Recarga una base **aparte**, `donde_esta_test` (tu base de desarrollo no se toca; se niega a correr si la base no termina en `_test`).
2. Levanta la API en modo test en el puerto `3100` con contraseñas aleatorias (no usa tu `.env`).
3. Corre [`tests/donde-esta.tests.postman_collection.json`](backend/tests/donde-esta.tests.postman_collection.json) con Newman: **84 peticiones, 182 aserciones**, una o más por endpoint (éxito, validaciones, permisos, tokens vencidos o falsificados, registro con código, reclamar, cerrar, eliminar).
4. Apaga la API y termina con código `0` si todo pasó (o `1` si algo falló o la API registró un error 500).

En modo test la API no envía correos: devuelve el código de verificación en `codigoPrueba` para probar el registro completo. Ese campo **nunca** aparece en desarrollo ni en producción.

### Frontend

Con la API corriendo (`npm run dev` en `backend/`):

```bash
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:3000/api
npm install
npm run dev                 # http://localhost:5173
```

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo de Vite en el puerto 5173 |
| `npm run build` | Compila a `frontend/dist/` (lo que se sube a Nginx) |
| `npm run preview` | Sirve la compilación para revisarla |
| `npm run lint` | ESLint |

**Páginas**

| Ruta | Página | Acceso |
|---|---|---|
| `/` | Inicio | Público |
| `/objetos` | Listado con barra de búsqueda, filtros (tipo, estatus, categoría) y paginación 6 / 12 / 24, todo en la URL | Público |
| `/objetos/:id` | Detalle; contacto, «Es mío» / «Lo tengo» e historial con sesión | Público |
| `/objetos/nuevo` | Reportar objeto | Con sesión |
| `/mis-reportes` | Reportes propios | Con sesión |
| `/objetos/:id/editar` | Editar reporte (incluye estatus) | Admin |
| `/admin` | Panel admin: casos reclamados y «Cerrar caso» | Admin |
| `/login` · `/registro` · `/verificar` | Sesión, registro por número de control y código de 6 dígitos | Público |
| `*` | 404 | Público |

**Fotos de ejemplo:** algunos objetos del seed usan fotos servidas por la propia app (`imagenUrl: "/fotos/archivo.jpg"`). Viven en `frontend/public/fotos/`, que **no se sube a Git**: cópialas a mano en cada máquina (o al servidor antes de `npm run build`). Si falta una foto, la tarjeta muestra el ícono de la categoría.

**Reglas del frontend**

- Ningún componente usa `fetch` directo: todo pasa por [`src/services/api.js`](frontend/src/services/api.js), que agrega `Authorization: Bearer …` cuando hay sesión.
- Ningún texto visible está escrito en el JSX: todo sale de [`src/labels/es.json`](frontend/src/labels/es.json).
- La sesión se guarda en `localStorage` y se cierra sola al vencer el JWT (2 h) o si la API responde `TOKEN_EXPIRADO` / `TOKEN_INVALIDO`.
- Editar, Cerrar caso y Eliminar solo se muestran al admin (la API también lo valida).
- Validación en cliente con las mismas reglas que la API; los errores de validación del servidor se marcan en su campo.
- Diseño azul / blanco / dorado, responsive, modo oscuro, skeletons, toasts y modales animados.

---

## Usuarios de prueba

| Rol | Usuario | Contraseña |
|---|---|---|
| Admin | `ADMIN01` | `ADMIN_PASSWORD` del `.env` |
| Usuario (ya verificado) | `22130001` | `DEMO_PASSWORD` del `.env` |
| Admin del profesor (solo OCI) | `PROFESOR` | Se entrega por canal privado |

En OCI también existen las cuentas de `seed.local.json`: `ADMIN00`–`ADMIN02`, `PROFESOR` y tres alumnos de ejemplo.

> Las contraseñas de la instancia OCI se entregan **por Moodle / canal privado**, nunca en el repositorio.

---

## API

Base: `http://localhost:3000/api` (local) · `http://<IP_PUBLICA>/api` (OCI).
Rutas protegidas: header `Authorization: Bearer <token>`.

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/health` | público | Estado de la API y de MongoDB |
| POST | `/auth/registro` | público | `{ numeroControl, password }` → envía código a `alu.<nc>@correo.itlalaguna.edu.mx` |
| POST | `/auth/verificar` | público | `{ numeroControl, codigo }` → activa la cuenta |
| POST | `/auth/reenviar-codigo` | público | `{ numeroControl }` (1 por minuto) |
| POST | `/auth/login` | público | `{ numeroControl, password }` → `{ token, usuario }` |
| GET | `/objetos` | público | Lista paginada. Búsqueda: `q` (nombre o descripción, sin importar mayúsculas ni acentos, máx. 80 caracteres). Filtros: `tipo`, `estatus`, `categoria`. Paginación: `page`, `limit` (máx. 50) |
| GET | `/objetos/mios` | usuario | Reportes del usuario con sesión |
| GET | `/objetos/:id` | público | Detalle; incluye `contacto` solo con sesión |
| POST | `/objetos` | usuario | Crear reporte (estatus `activo`) |
| PUT | `/objetos/:id` | admin | Editar (incluye `estatus`) |
| PATCH | `/objetos/:id/reclamar` | usuario | "Es mío" / "Lo tengo" → `reclamado`. Body opcional `{ telefono }` (10 dígitos). El contacto de quien reclama (`contactoReclamo`: nombre, número de control, correo y teléfono) solo lo ven quien reportó, el admin y el propio reclamante |
| PATCH | `/objetos/:id/cerrar` | admin | `activo` / `reclamado` → `cerrado` |
| DELETE | `/objetos/:id` | admin | Eliminar |

Sin `estatus` en la consulta, `GET /objetos` devuelve `activo` y `reclamado` (los cerrados se piden con `?estatus=cerrado`). Respuesta paginada: `{ data, total, page, pages }`.

### Ejemplo: crear un reporte

```http
POST /api/objetos
Authorization: Bearer <token>
Content-Type: application/json

{
  "nombre": "Calculadora Casio fx-991",
  "descripcion": "Calculadora gris con mis iniciales grabadas atrás.",
  "tipo": "perdido",
  "categoria": "utiles_escolares",
  "lugar": "edificios_aulas",
  "fecha": "2026-12-11",
  "telefonoContacto": "8711234567"
}
```

### Catálogos (valores válidos)

| Campo | Valores |
|---|---|
| `tipo` | `perdido`, `encontrado` |
| `estatus` | `activo`, `reclamado`, `cerrado` |
| `categoria` | `electronica`, `credencial_documentos`, `llaves`, `ropa_accesorios`, `utiles_escolares`, `termos_botellas`, `mochilas_bolsas`, `otro` |
| `lugar` | `biblioteca`, `cafeteria`, `centro_computo`, `laboratorios`, `canchas_gimnasio`, `auditorio`, `estacionamiento`, `edificios_aulas`, `oficinas_administrativas`, `otro` |

### Errores

Todas las respuestas de error tienen la misma forma:

```json
{ "error": "Revisa los campos marcados.", "codigo": "VALIDACION", "detalles": { "nombre": "Este campo es obligatorio." } }
```

| HTTP | Cuándo | Códigos |
|---|---|---|
| 400 | Validación, JSON inválido, código incorrecto o vencido | `VALIDACION`, `JSON_INVALIDO`, `CODIGO_INCORRECTO`, `CODIGO_VENCIDO` |
| 401 | Sin sesión, token inválido o vencido, credenciales malas | `SIN_SESION`, `TOKEN_INVALIDO`, `TOKEN_EXPIRADO`, `CREDENCIALES_INVALIDAS` |
| 403 | Sin permiso | `SOLO_ADMIN`, `NO_VERIFICADO`, `RECLAMO_PROPIO` |
| 404 | No existe | `NO_ENCONTRADO`, `ID_INVALIDO`, `RUTA_NO_ENCONTRADA`, `NO_EN_PADRON`, `USUARIO_NO_ENCONTRADO` |
| 409 | Conflicto de estado | `YA_REGISTRADO`, `YA_VERIFICADO`, `NO_RECLAMABLE`, `NO_CERRABLE`, `YA_EXISTE` |
| 429 | Demasiado pronto / demasiados intentos | `ESPERA_REENVIO`, `INTENTOS_AGOTADOS` |
| 502 | No se pudo enviar el correo | `CORREO_NO_ENVIADO` |

El frontend traduce cada `codigo` con `frontend/src/labels/es.json → errores.codigos`.

### Colección Postman

Importa [`docs/donde-esta.postman_collection.json`](docs/donde-esta.postman_collection.json), llena `demoPassword` y `adminPassword`, y corre "Login demo" / "Login admin": los tokens se guardan solos.

---

## Despliegue en OCI

**App en línea:** https://129-158-243-203.sslip.io · también https://129.158.243.203 · API: `/api/health`

> `129-158-243-203.sslip.io` es un dominio público gratuito de [sslip.io](https://sslip.io) que apunta a la IP. Las dos direcciones tienen certificado de Let's Encrypt, y `http://` redirige a `https://`.

Instancia Rocky Linux 8 con Node 22, MongoDB 8, PM2 y Nginx (basado en el material del curso del 3 y 4 de diciembre).

```bash
ssh -i <llave> rocky@<IP_PUBLICA>

# 1. Código y variables (el .env solo vive en el servidor)
cd ~ && git clone https://github.com/MiguelAGDev/donde-esta.git
cd donde-esta/backend && cp .env.example .env && nano .env
#   NODE_ENV=production · CORS_ORIGIN=http://<IP_PUBLICA> · JWT_SECRET largo · SMTP_* · ADMIN_* · DEMO_*
npm install --omit=dev && npm run seed   # sin dependencias de desarrollo (Newman)
curl http://127.0.0.1:3000/api/health

# 2. API con PM2 (arranca sola al reiniciar el servidor)
pm2 start src/server.js --name donde-esta-api --max-memory-restart 250M
pm2 save && pm2 startup     # ejecutar el comando que imprime

# 3. Frontend: la API se llama por la misma IP, en /api
cd ~/donde-esta/frontend
echo "VITE_API_URL=/api" > .env.production
npm install && npm run build
sudo mkdir -p /usr/share/nginx/html/donde-esta
sudo cp -r dist/* /usr/share/nginx/html/donde-esta/
sudo restorecon -R /usr/share/nginx/html/donde-esta   # etiqueta SELinux para que Nginx lea los archivos
```

Las fotos de ejemplo no están en el repo: antes del `npm run build` se copian desde la laptop.

```bash
scp -i <llave> frontend/public/fotos/*.jpg rocky@<IP_PUBLICA>:donde-esta/frontend/public/fotos/
```

Nginx (`/etc/nginx/conf.d/donde-esta.conf`): sirve el build del frontend y hace proxy de `/api` a Node. `default_server` hace que gane sobre el sitio de ejemplo que trae `nginx.conf`.

```nginx
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name <IP_PUBLICA>;
    root /usr/share/nginx/html/donde-esta;
    index index.html;

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;

    location /api/ {
        proxy_pass http://127.0.0.1:3000/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location / {
        try_files $uri /index.html;   # React Router al recargar
    }
}
```

```bash
sudo nginx -t && sudo systemctl reload nginx
# Rocky + SELinux: permitir que Nginx haga proxy a Node (una sola vez)
sudo setsebool -P httpd_can_network_connect 1
```

En OCI, la Security List de la VCN debe permitir entrada TCP en los puertos 22 y 80.

### HTTPS (certificado para la IP)

Let's Encrypt emite certificados para direcciones IP con el perfil `shortlived` (duran unos 6 días), así que la renovación es automática. Certbot 5.4+ se instaló con pip sobre Python 3.11, porque Rocky 8 no lo trae en sus repositorios.

```bash
sudo dnf -y install python3.11
sudo python3.11 -m venv /opt/certbot && sudo /opt/certbot/bin/pip install "certbot>=5.4"
sudo ln -sf /opt/certbot/bin/certbot /usr/local/bin/certbot

# El reto se valida por el puerto 80 (webroot)
sudo certbot certonly --webroot -w /usr/share/nginx/html/donde-esta \
  --ip-address <IP_PUBLICA> --preferred-profile shortlived --cert-name donde-esta
```

- Nginx: un `server` en el 443 con `ssl_certificate /etc/letsencrypt/live/donde-esta/fullchain.pem` y `ssl_certificate_key …/privkey.pem`. Las ubicaciones de la app viven en `/etc/nginx/donde-esta-app.conf` y las incluyen el 80 y el 443.
- Renovación: `certbot-renew.timer` (systemd) corre `certbot renew` dos veces al día y recarga Nginx; en la renovación, `renew_before_expiry = 3 days`.
- `CORS_ORIGIN` del `.env` incluye `https://<IP_PUBLICA>`.
- En OCI, la Security List permite TCP 443. `~/activar-https.sh` hace que el 80 redirija a HTTPS, salvo `/.well-known/acme-challenge/`, que se deja libre para las renovaciones.
- El dominio `129-158-243-203.sslip.io` tiene su propio certificado de 90 días: `certbot certonly --webroot -w … -d 129-158-243-203.sslip.io --cert-name donde-esta-dominio`. Tiene además su propio bloque `server` en el 443.

### Redeploy

```bash
cd ~/donde-esta && git pull
cd backend && npm install --omit=dev && pm2 restart donde-esta-api
cd ../frontend && npm install && npm run build
sudo rm -rf /usr/share/nginx/html/donde-esta/*
sudo cp -r dist/* /usr/share/nginx/html/donde-esta/ && sudo restorecon -R /usr/share/nginx/html/donde-esta
```

---

## Equipo

| Integrante | Rol principal | También hizo |
|---|---|---|
| Miguel Ángel | **Backend**: API Express, modelos, auth con JWT y verificación por correo, seed y pruebas | Instaló el software del servidor (Node, MongoDB, PM2, Nginx, certbot) y montó la app en OCI |
| Azucena | **Frontend**: React, rutas, páginas, formularios y diseño | Creó y configuró la instancia de OCI (red y reglas de seguridad) |

Lo demás (README, datos de ejemplo, pruebas en el navegador y la demo) lo hicieron los dos.
