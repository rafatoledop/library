# Sistema de Gestion de Biblioteca

Proyecto estructurado en arquitectura Monorepo que incluye:

- **backend/**: API REST construida con Spring Boot 4 (Java 21), PostgreSQL, Flyway, JWT y MailHog.
- **frontend/**: Aplicacion web construida con React 18, Vite, TypeScript, TailwindCSS, Zustand y React Router.

---

## Requisitos Previos

- Java 21 o superior
- Node.js 18 o superior y npm / pnpm
- Docker y Docker Compose

---

## Configuracion de Variables de Entorno (Opcional)

El proyecto tiene `.env.example`. Para modificar los puertos, credenciales de base de datos o la clave secreta de JWT, puedes crear  una copia local `.env`:

```bash
cp .env.example .env
```

*(Si no se crea el archivo `.env`, Docker Compose utilizara automaticamente los valores de desarrollo por defecto).*

---

## Inicio Rapido con Docker Compose

Para levantar todos los servicios (Base de Datos, Backend, Frontend y MailHog):

```bash
docker compose up -d --build
```

### URLs de los Servicios

- **Frontend (React)**: http://localhost:3000
- **Backend (Spring Boot API)**: http://localhost:8080
- **Swagger UI (Documentacion Interactiva)**: http://localhost:8080/swagger-ui.html
- **OpenAPI Spec (YAML)**: http://localhost:8080/api-docs.yaml
- **OpenAPI Spec (JSON)**: http://localhost:8080/api-docs
- **MailHog (Bandeja de Correos)**: http://localhost:8025
- **PostgreSQL**: localhost:5435 (Base de datos: `testdb`, Usuario: `testuser`, Password: `testpassword`)

---

## Desarrollo en Local

### 1. Iniciar Servicios de Soporte (PostgreSQL y MailHog)

```bash
docker compose up test-db mailhog -d
```

### 2. Ejecutar el Backend (Spring Boot)

```bash
cd backend
./gradlew bootRun
```

Para ejecutar las pruebas automatizadas del backend:

```bash
cd backend
./gradlew test
```

### 3. Ejecutar el Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

El frontend estara disponible en http://localhost:5173

---

## Credenciales por Defecto

El sistema incluye una cuenta administrativa inicial creada automaticamente por las migraciones:

- **Email**: `admin@biblioteca.com`
- **Password**: `admin123`
- **Rol**: `ADMIN`

Los usuarios estandar pueden registrarse libremente desde la aplicacion con el rol de `BIBLIOTECARIO`.

---

## Colecciones para Pruebas de API

En la raiz del proyecto se encuentran las colecciones listas para importar:

- **Postman**: `library_api_collection.json` (incluye script para auto-guardar el token JWT al hacer login).
- **Hoppscotch**: `hoppscotch_collection.json` (formato nativo v2 para importar directamente).

---

## Detener los Servicios

```bash
docker compose down
```

Para detener y eliminar los volumenes de persistencia de datos:

```bash
docker compose down -v
```
