# Real Estate API (Node.js + Express + Prisma + PostgreSQL)

Backend educativo para gestionar propiedades inmobiliarias con arquitectura por capas y buenas practicas.

## Stack tecnico

- Node.js + Express
- PostgreSQL
- Prisma ORM
- JWT para autenticacion
- Zod para validaciones

## Estructura del proyecto

```bash
src/
  routes/
  controllers/
  services/
  db/
  middlewares/
  validators/
prisma/
```

## Variables de entorno

Crear archivo `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/real_estate_db?schema=public"
JWT_SECRET="super_secret_change_me"
PORT=3000
ADMIN_EMAIL="admin@realestate.com"
ADMIN_PASSWORD="Admin123*"
```

> Requeridas por el enunciado: `DATABASE_URL`, `JWT_SECRET`, `PORT`.

## Instalacion paso a paso

1. Inicializar e instalar dependencias:

```bash
npm init -y
npm install express cors helmet morgan dotenv jsonwebtoken bcryptjs zod @prisma/client
npm install -D prisma nodemon
```

2. Inicializar Prisma:

```bash
npx prisma init
```

3. Definir modelo en `prisma/schema.prisma` y generar migracion:

```bash
npx prisma migrate dev --name init_properties
npx prisma generate
```

4. Levantar API en desarrollo:

```bash
npm run dev
```

## Modelo de datos

`prisma/schema.prisma`:

- `id`: autoincremental
- `title`: string requerido
- `price`: decimal
- `location`: string requerido
- `available`: boolean
- `createdAt`: fecha automatica

## Endpoints (versionados)

Base URL: `http://localhost:3000/api/v1`

### Auth

#### `POST /auth/login`
Autentica usuario admin y retorna JWT.

Body:

```json
{
  "email": "admin@realestate.com",
  "password": "Admin123*"
}
```

Respuesta 200:

```json
{
  "token": "<JWT>",
  "tokenType": "Bearer",
  "expiresIn": "1h"
}
```

### Properties

#### `GET /properties`
Lista propiedades con filtros y paginacion.

Query params opcionales:
- `location`
- `minPrice`
- `maxPrice`
- `page` (default 1)
- `limit` (default 10)

Ejemplo:

```http
GET /api/v1/properties?location=Poblado&minPrice=200000000&maxPrice=600000000&page=1&limit=5
```

Respuesta 200:

```json
{
  "data": [
    {
      "id": 1,
      "title": "Apartamento en Medellin",
      "price": "350000000.00",
      "location": "El Poblado",
      "available": true,
      "createdAt": "2026-04-28T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 5,
    "total": 1,
    "totalPages": 1
  }
}
```

#### `GET /properties/:id`
Obtiene una propiedad por ID.

Respuesta 200:

```json
{
  "id": 1,
  "title": "Apartamento en Medellin",
  "price": "350000000.00",
  "location": "El Poblado",
  "available": true,
  "createdAt": "2026-04-28T00:00:00.000Z"
}
```

#### `POST /properties` ??
Crea propiedad (requiere JWT).

Headers:

```http
Authorization: Bearer <JWT>
```

Body:

```json
{
  "title": "Casa campestre",
  "price": 820000000,
  "location": "Envigado",
  "available": true
}
```

Respuesta 201:

```json
{
  "id": 2,
  "title": "Casa campestre",
  "price": "820000000.00",
  "location": "Envigado",
  "available": true,
  "createdAt": "2026-04-30T18:10:00.000Z"
}
```

#### `PUT /properties/:id` ??
Actualiza propiedad (requiere JWT).

Body:

```json
{
  "title": "Casa campestre renovada",
  "price": 900000000,
  "location": "Envigado",
  "available": false
}
```

Respuesta 200: propiedad actualizada.

#### `DELETE /properties/:id` ??
Elimina propiedad (requiere JWT).

Respuesta 204: sin contenido.

## Validaciones implementadas

- **Body**:
  - `title` requerido
  - `price` numero positivo
  - `location` requerido
  - `available` boolean
- **Params**:
  - `id` entero positivo
- **Query**:
  - `location` string
  - `minPrice`/`maxPrice` numericos
  - `page`/`limit` numericos

## Manejo de errores

- `400`: errores de validacion
- `401`: token invalido/faltante o login fallido
- `404`: recurso o ruta no encontrada
- `500`: error interno

## Como probar en Postman

1. Ejecuta `POST /api/v1/auth/login` y copia el `token`.
2. En endpoints protegidos agrega header:
   - `Authorization: Bearer <token>`
3. Prueba CRUD completo de `properties`.
4. Prueba filtros/paginacion con query params.

## Explicacion de archivos clave

- `src/routes/*`: define rutas HTTP versionadas
- `src/controllers/*`: traduce request/response y delega logica
- `src/services/*`: logica de negocio + acceso a Prisma
- `src/db/prisma.js`: cliente Prisma unico
- `src/middlewares/auth.middleware.js`: protege rutas con JWT
- `src/middlewares/validate.middleware.js`: aplica esquemas Zod
- `src/middlewares/error.middleware.js`: errores centralizados
- `src/validators/*`: reglas de validacion por recurso

## Commits recomendados (trabajo en pareja)

1. `chore: bootstrap backend with express and prisma`
2. `feat: add prisma property model and initial migration`
3. `feat: implement auth login endpoint with jwt`
4. `feat: implement properties CRUD with service layer`
5. `feat: add zod validation and global error handling`
6. `docs: add setup guide and endpoint examples in readme`

## Decisiones tecnicas

- Se usa Prisma para evitar SQL repetitivo y mejorar mantenibilidad.
- Se separa en capas para escalar a mas entidades.
- JWT solo protege endpoints mutables para seguir REST convencional.
- Validaciones en middleware para mantener controladores limpios.

## Integracion en tu proyecto

Si ya tienes otro backend, integra por bloques:

1. Copia `prisma/schema.prisma` y ajusta `DATABASE_URL`.
2. Ejecuta migraciones (`npx prisma migrate dev`).
3. Copia `src/db`, `src/middlewares`, `src/validators`.
4. Agrega `routes`, `controllers`, `services` de `properties` y `auth`.
5. Monta rutas en tu `app.js` bajo `/api/v1`.
6. Verifica login + token + CRUD protegido.

Con esto ya puedes extender a `users`, `owners`, `appointments` o `contracts` sin romper la base.
