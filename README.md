# GameStore – Frontend

Interfaz web de **GameStore**, una tienda de videojuegos. Está hecha con React y se comunica con una API REST propia (Spring Boot) que protege las rutas con **JWT** y roles.

Proyecto de la asignatura **DSY1104 – Desarrollo Fullstack II** (Evaluación Final Transversal).

- Backend: https://github.com/phariciencadeau/gamestore-backend

## Tecnologías

| Área | Herramienta |
|---|---|
| Interfaz | React 19, React Router 7 |
| Estilos | Bootstrap 5.3 (diseño responsivo) y CSS propio |
| Comunicación con la API | Axios, con un interceptor que agrega el token `Authorization: Bearer` |
| Pruebas unitarias | Jasmine + Karma (Chrome sin ventana) |

## Cómo ejecutarlo

Requisitos: **Node.js 18 o superior** y el **backend corriendo en el puerto 8080** (ver el repositorio del backend).

```bash
npm install
npm start
```

La aplicación abre en http://localhost:3000.

Si el backend está en otra dirección, se puede cambiar con una variable de entorno antes de arrancar:

```bash
REACT_APP_API_URL=http://otra-direccion:8080/api/v1
```

Orden de arranque: **MySQL → backend (8080) → frontend (3000)**.

## Usuarios de prueba

| Rol | Correo | Contraseña | Qué puede hacer |
|---|---|---|---|
| Administrador | admin@duoc.cl | admin123 | Acceso total al panel (productos, blogs y usuarios) |
| Vendedor | luis@duoc.cl | 1234 | Entra al panel con acceso reducido |
| Cliente | maria@gmail.com | 1234 | Solo la tienda; no entra al panel |
| Cliente | carlos@profesor.duoc.cl | 1234 | Solo la tienda; no entra al panel |

## Rutas

| Ruta | Descripción |
|---|---|
| `/` | Página de inicio |
| `/login` | Inicio de sesión |
| `/registro` | Registro de usuarios nuevos (rol cliente) |
| `/admin` | Panel de administración (solo administrador y vendedor) |

## Validaciones de formulario

- **Correo:** obligatorio, máximo 100 caracteres, solo `@duoc.cl`, `@profesor.duoc.cl` o `@gmail.com`.
- **Contraseña:** de 4 a 10 caracteres.
- **RUN:** de 7 a 9 caracteres, sin puntos ni guion, con dígito verificador correcto (módulo 11).
- **Nombre:** obligatorio, máximo 50. **Apellidos:** obligatorio, máximo 100.
- **Dirección:** obligatoria, máximo 300. **Fecha de nacimiento:** opcional.

Las mismas reglas se validan también en el backend.

## Pruebas unitarias (Jasmine + Karma)

```bash
npm run test:karma
```

Ejecuta 40 pruebas sobre las funciones de validación, el login y el registro. El backend se simula, así que no hace falta tenerlo encendido. Al terminar se genera el informe de cobertura en `coverage/index.html`.

## Estructura

```
src/
  Pages_reacts/   login, registro, inicio y panel de administración
  services/       UsuarioService.js (llamadas a la API con Axios)
  utils/          validaciones, manejo de sesión y datos de regiones
test/             pruebas Jasmine (*.spec.js) y entrada de Karma
karma.conf.js     configuración de Karma
```

## Notas

- Los productos y blogs del panel se guardan en `localStorage`. Los **usuarios** se guardan en la base de datos MySQL a través de la API.

## Autor

- Pharicien Cadeau