# Adoptá — Plan de Diseño y Arquitectura

**Adoptá** es una plataforma web estilo marketplace solidario para la adopción gratuita de **todo tipo de animales** (perros, gatos, conejos, aves, roedores y otras mascotas), **100% sin fines de lucro**, pensada para correr en tu **home server** mediante Docker sin costos recurrentes en la nube.

---

## 1. Principios y Reglas de la Plataforma

- **Adopción 100% gratuita (prohibida la venta):** Es una regla central de funcionamiento (no un eslogan): no existe campo de precio, no se permiten ventas ni pedidos de dinero encubiertos. Al publicar se exige confirmar que la adopción es gratuita, y cualquier usuario puede reportar publicaciones sospechosas.
- **Solo medio de comunicación (deslinde de responsabilidad):** Adoptá funciona únicamente como un espacio de difusión y contacto entre personas. La plataforma no interviene en la entrega ni valida a los adoptantes: **la responsabilidad de verificar y asegurarse de que el animal vaya a una familia responsable recae exclusivamente en quien lo da en adopción**. Esto se muestra de forma visible en el pie de página, en la página de aviso/reglas y al momento de publicar.
- **Para todo tipo de animales:** Diseñada desde el inicio con soporte multi-especie (`Perro`, `Gato`, `Conejo`, `Ave`, `Otro`) y atributos flexibles según el animal.
- **Mobile-first:** La mayoría de las adopciones se descubren y comparten desde el celular (especialmente vía WhatsApp e Instagram).
- **Self-hosted y sin servicios pagos:** Base de datos, autenticación y almacenamiento de imágenes corren localmente en tu servidor.
- **Compartible por diseño:** Cada publicación tiene su propia URL con vista previa enriquecida (Open Graph: foto, nombre, especie, edad y ciudad) al pegar el enlace en WhatsApp o redes.

---

## 2. Arquitectura Técnica (Home Server)

Monolito moderno en **Next.js** desplegado con **Docker Compose**, pensado para ser liviano, rápido y fácil de mantener y respaldar en un servidor doméstico:

| Capa | Tecnología recomendada | Motivo |
| :--- | :--- | :--- |
| **Frontend + Backend** | **Next.js (App Router + TypeScript)** | Un solo proyecto y contenedor (`output: "standalone"`). SSR para SEO y vistas previas Open Graph en WhatsApp. |
| **Estilos** | **Tailwind CSS** | Desarrollo ágil, diseño responsivo y sistema de colores cálido consistente. |
| **Base de datos** | **PostgreSQL (`postgres:17-alpine`) + Prisma ORM** | Mismo motor que ya usás en tu servidor con Coolify; robusto, con backups simples vía `pg_dump`. |
| **Imágenes** | **Volumen local Docker + `sharp`** | Al subir fotos, el servidor las comprime automáticamente a WebP (máx. ~1200px, ~150-250 KB) y genera miniaturas para cuidar disco y ancho de banda residencial. |
| **Autenticación** | **Auth.js (NextAuth) con credenciales** | Registro/login con email y contraseña (`bcrypt`), sesiones en cookies `HttpOnly` y recuperación de contraseña por enlace al email. |
| **Emails** | **Nodemailer (SMTP)** | Envío de correos transaccionales: enlace para restablecer contraseña y avisos mensuales de renovación de publicaciones (compatible con SMTP gratuito como Brevo, Resend o Gmail, y Mailpit en desarrollo local). |
| **Tareas programadas** | **Cron diario (en Docker)** | Revisa publicaciones con 1 mes de antigüedad para enviar el mail de renovación y elimina automáticamente las no renovadas tras 1 mes de margen (junto con sus fotos en disco). |
| **Despliegue** | **Docker Compose (compatible con Coolify)** | Levanta la app y PostgreSQL listos para desplegar desde Coolify o `docker compose up -d`. |
| **Acceso externo** | **Coolify (Traefik) + Cloudflare Tunnel** | Ya los tenés corriendo en el servidor, con HTTPS automático sin abrir puertos en el router. |

```mermaid
flowchart LR
    User["Usuario (Celular / PC)"] -->|HTTPS| Proxy["Reverse Proxy / Cloudflare Tunnel"]
    Proxy --> App["Adoptá — Next.js (Docker)"]
    App --> DB[("PostgreSQL / SQLite (Volumen Docker)")]
    App --> Media["Fotos optimizadas WebP (/data/uploads)"]
    User -.->|Botón WhatsApp prearmado| WA["WhatsApp del publicador"]
```

---

## 3. Modelo de Datos

```mermaid
erDiagram
    User ||--o{ PetPost : publica
    User ||--o| ShelterProfile : tiene_perfil_refugio
    User ||--o{ Favorite : guarda
    User ||--o{ AdoptionInquiry : envia
    User ||--o{ Report : reporta
    User ||--o{ PasswordResetToken : solicita
    PetPost ||--o{ PetPhoto : tiene
    PetPost ||--o{ Favorite : marcado_en
    PetPost ||--o{ AdoptionInquiry : recibe
    PetPost ||--o{ Report : recibe

    User {
        string id PK
        string name
        string email UK
        string passwordHash
        string whatsappPhone
        string city
        string role "USER | SHELTER | ADMIN"
        datetime createdAt
    }

    ShelterProfile {
        string id PK
        string userId UK,FK
        string slug UK
        string displayName
        string bio
        string avatarUrl
        string bannerUrl
        string instagramHandle
        string donationAlias
        string donationHolderName
        string donationNote
        string city
        string province
        boolean verified
        datetime createdAt
        datetime updatedAt
    }

    PetPost {
        string id PK
        string slug UK
        string authorId FK
        string name "opcional"
        string species "DOG | CAT | RABBIT | BIRD | OTHER"
        string speciesOther
        string status "AVAILABLE | IN_PROCESS | ADOPTED"
        string ageCategory "BABY | YOUNG | ADULT | SENIOR (calculada)"
        int ageValue "opcional (ej. 4)"
        string ageUnit "MONTHS | YEARS | UNKNOWN"
        string ageText "opcional (ej. 4 meses)"
        string size "SMALL | MEDIUM | LARGE | NA"
        string sex "MALE | FEMALE | UNKNOWN"
        string breed
        string city
        string province
        string description
        boolean vaccinated
        boolean neutered
        boolean dewormed
        boolean goodWithKids
        boolean goodWithDogs
        boolean goodWithCats
        string whatsappPhone
        datetime renewedAt
        datetime renewalReminderSentAt
        datetime expiresAt
        datetime createdAt
        datetime updatedAt
    }

    PasswordResetToken {
        string id PK
        string userId FK
        string tokenHash UK
        datetime expiresAt
        datetime usedAt
        datetime createdAt
    }

    PetPhoto {
        string id PK
        string petPostId FK
        string url
        int sortOrder
    }

    Favorite {
        string userId PK,FK
        string petPostId PK,FK
        datetime createdAt
    }

    AdoptionInquiry {
        string id PK
        string petPostId FK
        string senderId FK
        string senderName
        string senderContact
        string message
        string status "PENDING | CONTACTED | CLOSED"
        datetime createdAt
    }

    Report {
        string id PK
        string petPostId FK
        string reporterId FK
        string reason
        string details
        string status "OPEN | REVIEWED | DISMISSED"
        datetime createdAt
    }
```

---

## 4. Funcionalidades Clave

### 4.1. Exploración y Filtros (Home — Acceso Público sin Cuenta)
- **Sin necesidad de registrarse:** cualquier visitante puede explorar todas las publicaciones, usar filtros, ver la ficha completa y contactar por **WhatsApp**.
- **Selector rápido de especie** en la cabecera (`Todos`, `Perros`, `Gatos`, `Conejos`, `Aves`, `Otros`).
- **Buscador libre** por nombre, especie, raza, ciudad o palabras clave.
- **Filtros combinables:**
  - Ciudad / Provincia
  - Tamaño (`Chico`, `Mediano`, `Grande`)
  - Edad (`Cachorro / Cría`, `Joven`, `Adulto`, `Senior`)
  - Sexo (`Macho`, `Hembra`)
  - Convivencia (`Apto niños`, `Apto perros`, `Apto gatos`)
  - Salud (`Vacunado`, `Castrado`)
  - Estado (por defecto `Disponible` y `En proceso`, con opción de ver `Adoptados`).
- **Tarjetas limpias:** Foto principal 4:3, badges de especie y estado, nombre, edad, tamaño, ciudad y botón de favorito (corazón).

### 4.2. Ficha del Animal y Botón Directo a WhatsApp
- **Galería de fotos** con miniaturas y vista ampliada.
- **Resumen rápido:** Especie, edad, tamaño, sexo, ubicación aproximada (ciudad/barrio, nunca dirección exacta) y chips de salud/convivencia.
- **Botón principal a WhatsApp con mensaje prearmado:**
  Redirige a `https://wa.me/<codigo_pais_y_numero>?text=<mensaje_codificado>` con un mensaje listo para enviar:
  > *"¡Hola [Nombre del publicador]! Vi a [Nombre del animal] en Adoptá y me gustaría saber más para adoptarlo. Publicación: [URL]"*
- **Solicitud de adopción interna (alternativa a WhatsApp):** Formulario simple (nombre, contacto, mensaje) visible en el panel del publicador.
- **Botón "Compartir"** (Web Share API en celular o copiar enlace) y **botón "Reportar publicación"** (incluyendo motivo *"Intento de venta / pedido de dinero"*).

### 4.3. Cuentas de Usuario y Panel "Mis Publicaciones"
- **Registro obligatorio solo para publicar:** para cargar animales es necesario crear cuenta con **email y contraseña** (elegida por el usuario).
- **Recuperación de contraseña:** flujo *"¿Olvidaste tu contraseña?"* que envía un email con un enlace temporal de un solo uso para restablecer la clave.
- **Perfil:** nombre visible y número de WhatsApp por defecto.
- **Publicar / Editar animal:**
  - Selección de especie + subida de hasta **3 fotos** con vista previa, eliminación y portada ordenable.
  - Nombre del animal **opcional** (si no tiene nombre, se muestra por especie, ej. *"Perro en adopción"*).
  - **Edad simplificada:** número + unidad (`meses` o `años`) o *"No se sabe"*; el sistema calcula automáticamente la categoría (`Cachorro / Cría`, `Joven`, `Adulto`, `Senior`) para los filtros sin contradicciones.
  - Datos básicos, checkboxes de vacunas/castración/convivencia, historia y WhatsApp de contacto.
  - Checkbox obligatorio: *"Declaro que esta adopción es 100% gratuita y sin fines de lucro (está prohibida la venta), y entiendo que Adoptá es solo un medio de comunicación, por lo que la responsabilidad de verificar que el animal vaya a una familia responsable es mía"*.
- **Panel "Mis Publicaciones":**
  - **Cambio rápido de estado con un clic:** `Disponible` → `En proceso` → `Adoptado`.
  - **Editar** cualquier dato y gestionar las hasta 3 fotos.
  - **Renovar** por 1 mes más o **Eliminar** publicación (borrando también sus fotos del disco).
- **Bandeja de solicitudes recibidas** y sección **Mis Favoritos**.

### 4.4. Renovación Mensual y Limpieza Automática
Para mantener el catálogo actualizado y evitar acumular publicaciones abandonadas ni espacio ocupado de más:
- **Al cumplirse 1 mes** desde la publicación (o última renovación), el sistema envía un **email automático** al publicador:
  - Si tiene nombre: *"¿[Nombre del animal] sigue disponible para adopción?"*
  - Si no tiene nombre: *"¿Este [especie, ej. perro/gato/animal] sigue disponible para adopción?"*
- Desde el enlace del correo (o desde "Mis Publicaciones"), el usuario puede **renovar la publicación** por 1 mes más o marcarla como **Adoptado**.
- **Eliminación automática tras 1 mes de margen:** si pasa 1 mes desde el aviso sin que el usuario renueve, la publicación **se elimina automáticamente** junto con sus fotos almacenadas en disco.

### 4.5. Perfiles de Refugios / Rescatistas (Habilitados por Admin)
- **Mismos permisos de publicación** que una cuenta común (adopción 100% gratuita, hasta 3 fotos, renovación mensual), pero con un **perfil público propio** (`/refugios/<slug>`).
- **Personalización visual del perfil:**
  - **Foto de perfil (icono / logo)** y **imagen de portada (banner)** detrás.
  - Nombre del refugio o página, descripción, ciudad/provincia y enlace a su **Instagram**.
- **Donaciones voluntarias (con botón de copiar alias):**
  - El refugio puede configurar su **Alias / CBU / CVU** y titular para recibir donaciones voluntarias.
  - Se aclara siempre que las donaciones son **100% voluntarias para sostener al refugio** y nunca un pago ni requisito para adoptar.
- **Catálogo propio y acceso directo:** en su perfil se muestran todos los animales que ese refugio tiene publicados en adopción, y en cada ficha de animal aparece el acceso directo al perfil del refugio. Además, al iniciar sesión, la cuenta de refugio tiene un botón directo en la navegación y en su panel para **ir a su propio perfil** (y editar su ícono, banner, alias e Instagram).
- **Control anti-estafas por `ADMIN`:** el refugio o página de Instagram se registra e inicia sesión normalmente como cualquier usuario. Luego, desde el panel `ADMIN`, el administrador ve el listado de cuentas registradas y **con un clic activa (o desactiva) el perfil de Refugio (`SHELTER`)** en las cuentas aprobadas, evitando que cualquiera cargue un alias falso por su cuenta.

### 4.6. Moderación y Panel de Administración
- Rol `ADMIN` con panel para:
  - Revisar reportes (venta encubierta, datos falsos, spam) y ocultar o eliminar publicaciones que incumplan las reglas.
  - **Ver el listado de cuentas registradas y activar/desactivar el modo Refugio (`SHELTER`)** con un clic.

---

## 5. Estilo Visual (Cálido y Amigable)

| Elemento | Color sugerido | Uso |
| :--- | :--- | :--- |
| **Fondo principal** | Crema suave `#FAF7F2` | Sensación cálida, cercana y descansada |
| **Tarjetas / Superficies** | Blanco cálido `#FFFFFF` + borde `#E8DFD1` | Contraste limpio para destacar las fotos |
| **Color primario** | Terracota `#D96B43` (hover `#BF5832`) | CTA "Publicar en adopción" y acciones principales |
| **Color secundario** | Verde oliva `#5E7A60` | Badges de `Disponible`, vacunas y confianza |
| **Acción WhatsApp** | Verde `#25D366` / `#1E9E52` | Botón de contacto directo |
| **Estado "En proceso"** | Ámbar cálido `#D99B26` | Indicador claro |
| **Estado "Adoptado"** | Gris piedra / oliva claro | Historias de adopción completadas |
| **Tipografía** | `Plus Jakarta Sans` (títulos) + `Inter` (cuerpo) | Amigable, moderna y legible en móvil |

---

## 6. Roadmap de Implementación

1. **Fase 1 — Base, Diseño y Catálogo (MVP Core)**
   - Inicializar Next.js + TypeScript + Tailwind + Prisma.
   - Crear esquema de base de datos (`PetPost` multi-especie) y seed con animales de ejemplo.
   - Construir Home con selector de especie, buscador, filtros combinables, tarjetas cálidas y ficha de detalle con **botón directo a WhatsApp prearmado**.
2. **Fase 2 — Cuentas, Recuperación de Clave, Subida de Fotos y Publicaciones**
   - Registro/login con email y contraseña, recuperación de contraseña por enlace al email (`Nodemailer` + tokens temporales) y perfil con WhatsApp.
   - Subida de hasta 3 imágenes por animal con compresión automática a WebP (`sharp`) en disco local.
   - Formulario para publicar/editar (nombre opcional, declaración sin fines de lucro), panel "Mis publicaciones" (cambio rápido de estado y renovación manual) y Favoritos.
3. **Fase 3 — Refugios, Renovación Automática, Moderación y Open Graph**
   - Perfiles públicos de **Refugios / Rescatistas** (`/refugios/[slug]`) con avatar, banner, Instagram, alias de donación voluntaria y catálogo propio, habilitados desde el panel `ADMIN`.
   - Job diario de renovación mensual (email al cumplirse 1 mes) y eliminación automática de publicaciones (y sus fotos) tras 1 mes sin renovar.
   - Formulario interno de adopción + bandeja en "Mi Panel".
   - Sistema de reportes (incluyendo intento de venta) y panel de moderación `ADMIN`.
   - Metadatos Open Graph dinámicos para compartir enlaces en WhatsApp y redes.
4. **Fase 4 — Despliegue en Home Server**
   - `Dockerfile` multi-stage (`output: "standalone"`) y `docker-compose.yml` con volúmenes persistentes para DB y fotos.
   - Guía/script de backups automáticos y conexión con Reverse Proxy o Cloudflare Tunnel.

---

## 7. Entorno del Home Server (Verificado)

- **Sistema:** Ubuntu 24.04.5 LTS — 15 GiB RAM (13 GiB libres) — 818 GB de disco libres.
- **Stack existente:** Docker + Docker Compose, **Coolify** (`Traefik v3.8` + `cloudflared`).
- **Dominio y puerto:** `adopta.com.ar` conectado por Cloudflare Tunnel al puerto `3005`.
- **Base de datos elegida:** **PostgreSQL (`postgres:17-alpine`)** en contenedor dedicado para Adoptá, consistente con los demás proyectos del servidor.
