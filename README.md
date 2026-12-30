<p align="center">
  <img src="public/logo.svg" alt="Adoptá" width="96" height="96" />
</p>

<h1 align="center">Adoptá</h1>

<p align="center">
  <strong>Plataforma web solidaria, 100% gratuita y open-source para la adopción responsable de todo tipo de animales.</strong>
</p>

<p align="center">
  Next.js 15 · TypeScript · Tailwind CSS v4 · Prisma · PostgreSQL · Sharp · Docker
</p>

---

## Sobre el proyecto

**Adoptá** es un marketplace solidario pensado para conectar a personas y refugios que tienen animales en adopción con familias dispuestas a brindarles un hogar responsable — **sin fines de lucro, sin intermediarios y 100% self-hosted**.

### Principios centrales
- **Adopción 100% gratuita (prohibida la venta):** no existe campo de precio; publicar requiere declarar explícitamente que la adopción es gratuita y cualquier visitante puede reportar intentos de venta.
- **Solo medio de comunicación:** la plataforma difunde y facilita el contacto directo, pero no interviene en la entrega. La responsabilidad de verificar que el animal vaya a una familia responsable recae exclusivamente en quien lo da en adopción.
- **Multi-especie:** soporte desde el primer día para perros, gatos, conejos, aves y otros animales.
- **Acceso libre para adoptar:** cualquiera puede explorar el catálogo, filtrar y contactar por WhatsApp sin crear cuenta. Solo se requiere registro para publicar.

---

## Funcionalidades principales

- **Catálogo público con filtros instantáneos**
  - Selector por especie con íconos SVG personalizados (`Todos`, `Perros`, `Gatos`, `Conejos`, `Aves`, `Otros`).
  - Buscador en tiempo real por texto y ciudad/provincia + filtros combinables (tamaño, edad, sexo, vacunado, castrado, convivencia con niños/perros/gatos y estado).
- **Ficha del animal y contacto directo por WhatsApp**
  - Galería de hasta **3 fotos** optimizadas con vista ampliada (lightbox).
  - Botón directo a **WhatsApp** con mensaje prearmado y formateo automático de código de país argentino (`549`).
  - Metadatos **Open Graph** dinámicos para compartir con vista previa enriquecida en WhatsApp y redes.
  - Botón para **reportar publicaciones** sospechosas (intento de venta, datos falsos, spam).
- **Cuentas, publicación y gestión**
  - Registro e inicio de sesión con email y contraseña (`bcryptjs` + cookies firmadas `HttpOnly`).
  - Recuperación de contraseña por email con enlaces temporales de un solo uso (`Nodemailer` + SMTP / Resend).
  - Subida de hasta **3 fotos por animal** comprimidas automáticamente a **WebP** (`sharp`, máx. 1200px) con selección de portada.
  - Nombre opcional del animal y **edad simplificada** (número + meses/años o *"No se sabe"*) con cálculo automático de categoría (`Cachorro`, `Joven`, `Adulto`, `Senior`).
  - Panel **Mis Publicaciones** para cambiar estado con un clic (`Disponible` → `En proceso` → `Adoptado`), editar, renovar o eliminar (borrando también las fotos del disco).
- **Perfiles verificados de Refugios / Rescatistas (`/refugios/[slug]`)**
  - Los refugios se registran como cualquier usuario y un `ADMIN` habilita su perfil verificado con un clic (previniendo alias falsos).
  - Perfil público personalizable con **ícono/logo**, **banner de portada**, bio, enlace a **Instagram**, catálogo propio y **alias para donaciones voluntarias** con botón de copiar.
- **Panel de Administración (`/admin`)**
  - Gestión de cuentas registradas (activar/desactivar modo Refugio `SHELTER`).
  - Moderación de reportes (descartar, marcar revisado o eliminar publicación y archivos).
- **Renovación mensual y limpieza automática**
  - Endpoint `/api/cron/monthly-cleanup` protegido por token: al cumplirse 1 mes envía un correo preguntando si el animal sigue disponible con botones de 1 clic (`/renovar`), y si pasa 1 mes más sin renovar elimina automáticamente la publicación y sus fotos.

---

## Stack tecnológico

| Capa | Tecnología |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router, `output: "standalone"`) + React 19 + TypeScript |
| **Estilos** | Tailwind CSS v4 + Tipografías `Plus Jakarta Sans` & `Inter` |
| **Base de datos** | PostgreSQL 17 + Prisma ORM 6 |
| **Autenticación** | Sesiones firmadas con HMAC-SHA256 (`HttpOnly`) + `bcryptjs` |
| **Imágenes** | Almacenamiento local en volumen + compresión automática a WebP con `sharp` |
| **Emails** | `Nodemailer` vía SMTP (compatible con Resend, Brevo, Gmail, etc.) |
| **Despliegue** | Docker multi-stage + Docker Compose |

---

## Estructura del proyecto

```text
├── prisma/
│   ├── schema.prisma        # Modelo de datos (User, ShelterProfile, PetPost, PetPhoto, Report, etc.)
│   └── seed.ts              # Script opcional de datos de ejemplo
├── public/
│   └── logo.svg             # Logo vectorial de Adoptá
├── scripts/
│   └── backup-db.sh         # Backup diario comprimido de PostgreSQL (retención 14 días)
├── src/
│   ├── app/                 # Páginas (Home, animales, publicar, mis-publicaciones, refugios, admin, auth, API)
│   ├── components/          # UI reutilizable + biblioteca de íconos SVG personalizados
│   └── lib/                 # Prisma, auth, emails, compresión de imágenes, helpers de edad y constantes
├── Dockerfile               # Build multi-stage liviano (Next.js standalone)
├── docker-compose.yml       # Despliegue de producción
├── docker-compose.dev.yml   # PostgreSQL local para desarrollo
└── .env.example             # Plantilla de variables de entorno
```

---

## Cómo correrlo en local

### Requisitos
- Node.js 20+ (probado en Node 22)
- Docker (para levantar PostgreSQL local) o una instancia de PostgreSQL 15+

### Pasos

1. **Clonar el repositorio e instalar dependencias:**
   ```bash
   git clone https://github.com/lautaromartinez04/adopta.git
   cd adopta
   npm install
   ```

2. **Configurar variables de entorno:**
   ```bash
   cp .env.example .env
   ```
   Editá `.env` con tu `DATABASE_URL` y un `AUTH_SECRET` aleatorio. *(Si dejás `SMTP_HOST` vacío en desarrollo, los correos de recuperación se muestran en consola y en pantalla para poder probarlos).*

3. **Levantar PostgreSQL local y sincronizar Prisma:**
   ```bash
   docker compose -f docker-compose.dev.yml up -d
   npx prisma generate
   npx prisma db push
   ```
   *(Opcional)* Si querés cargar animales de prueba:
   ```bash
   npm run db:seed
   ```

4. **Iniciar en modo desarrollo:**
   ```bash
   npm run dev
   ```
   Abrí [http://localhost:3000](http://localhost:3000).

### Asignar rol `ADMIN` a tu cuenta
1. Registrate normalmente en `/registro`.
2. Ejecutá en PostgreSQL:
   ```sql
   UPDATE "User" SET role = 'ADMIN' WHERE email = 'tu@email.com';
   ```
3. Al recargar ya vas a ver el acceso **Admin** (`/admin`).

---

## Variables de entorno

| Variable | Descripción |
| :--- | :--- |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL |
| `NEXT_PUBLIC_APP_URL` | URL pública de la web (ej. `https://adopta.com.ar`) |
| `AUTH_SECRET` | Secreto aleatorio largo para firmar cookies de sesión y tokens |
| `CRON_SECRET` | Token Bearer para proteger `POST /api/cron/monthly-cleanup` |
| `SMTP_HOST` | Servidor SMTP (ej. `smtp.resend.com`) |
| `SMTP_PORT` | Puerto SMTP (`465` SSL o `587` STARTTLS) |
| `SMTP_USER` | Usuario SMTP (en Resend: `resend`) |
| `SMTP_PASS` | Contraseña o API Key SMTP |
| `SMTP_FROM` | Remitente (ej. `Adoptá <no-reply@adopta.com.ar>`) |

---

## Despliegue en producción (Docker)

1. Creá tu `.env.production` basado en `.env.example`.
2. Asegurate de tener la red/base de datos PostgreSQL levantada y creá la carpeta persistente de fotos:
   ```bash
   mkdir -p uploads
   sudo chown -R 1001:1001 uploads
   docker compose up -d --build
   ```
3. *(Opcional)* Programá en `cron` el chequeo diario de renovaciones y backups:
   ```cron
   # Renovación mensual y limpieza automática (09:00)
   0 9 * * * curl -sS -X POST -H "Authorization: Bearer TU_CRON_SECRET" http://localhost:3005/api/cron/monthly-cleanup

   # Backup diario de PostgreSQL (04:00)
   0 4 * * * /ruta/a/scripts/backup-db.sh
   ```

---

## Contribuir y licencia

Este proyecto fue creado con fines solidarios y abiertos. Podés hacer fork, adaptarlo para tu ciudad o comunidad, abrir issues o enviar pull requests.
