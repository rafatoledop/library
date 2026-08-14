
# BiblioTech - Frontend

Aplicacion web para la gestion integral de bibliotecas, prestamos, catalogos con autocompletado ISBN y administracion de usuarios.

---

## Caracteristicas Implementadas

1. **Autenticacion y Roles**:

   - Inicio de sesion con JWT.
   - Servicio HTTP centralizado con interceptor de `Authorization: Bearer <token>`.
   - Deteccion de cuentas bloqueadas por mora.
2. **Catalogo con Busqueda**:

   - Filtro reactivo por titulo, autor, genero/materias y estado (`DISPONIBLE`, `PRESTADO`, `RESERVADO`).
   - Modal de alta de libros con el boton "Autocompletar desde ISBN" (integrado con el backend `/api/books/lookup/{isbn}`).
   - Solicitud inmediata de prestamo de ejemplares disponibles.
3. **Mis Prestamos**:

   - Control de prestamos activos con calculo de dias restantes.
   - Deteccion de prestamos vencidos con dias de mora acumulados.
   - Devolucion de libros con actualizacion instantanea de stock.
4. **Panel de Administracion**:

   - Estadisticas en tiempo real: Total libros, Disponibles, Prestados, Prestamos activos, Reservas pendientes y Cuentas bloqueadas.
   - Tabla de gestion de libros con eliminacion de ejemplares en estado `DISPONIBLE`.
   - Tabla de cuentas bloqueadas con modal de desbloqueo administrativo justificativo (`adminEmail`, `reason`).
5. **Manejo de Estado**:

   - Construido con Zustand (`authStore`, `bookStore`, `loanStore`, `adminStore`) con persistencia en `localStorage`.
6. **Validacion de Formularios**:

   - `react-hook-form` + `@hookform/resolvers` + `zod` siguiendo los esquemas de la API.

---

## Comandos de Ejecucion

### Instalacion de dependencias

```bash
npm install
```

### Iniciar servidor de desarrollo

```bash
npm run dev
```

### Compilar para produccion

```bash
npm run build
```
