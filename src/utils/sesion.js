// Utilidades de sesión (localStorage) del frontend.
// Los usuarios viven en el backend (Spring Boot + MySQL); aquí solo se guarda
// la sesión del usuario que inició sesión: datos básicos + token JWT.
// Las funciones de "base de datos local" de usuarios quedan de respaldo (ya no se usan).

const CLAVE_USUARIOS = 'gamestore_usuarios';
const CLAVE_SESION = 'gamestore_sesion';

const ADMIN_FABRICA = {
  run: '111111111',
  nombre: 'Administrador',
  apellidos: 'GameStore',
  correo: 'admin@duoc.cl',
  contrasena: 'admin123',
  tipoUsuario: 'administrador',
  region: 'Metropolitana de Santiago',
  comuna: 'Huechuraba',
  direccion: 'Av. Américo Vespucio 1501',
};

function leer(clave, porDefecto) {
  try {
    const texto = localStorage.getItem(clave);
    return texto ? JSON.parse(texto) : porDefecto;
  } catch {
    return porDefecto;
  }
}

function escribir(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    /* sin almacenamiento disponible: se ignora */
  }
}

const normalizar = (texto) => String(texto ?? '').trim().toLowerCase();

// ---------- Usuarios (respaldo local, ya no se usa) ----------

export function obtenerUsuarios() {
  const usuarios = leer(CLAVE_USUARIOS, null);
  if (Array.isArray(usuarios) && usuarios.length > 0) return usuarios;
  escribir(CLAVE_USUARIOS, [ADMIN_FABRICA]);
  return [ADMIN_FABRICA];
}

export function correoExiste(correo) {
  const clave = normalizar(correo);
  return obtenerUsuarios().some((u) => normalizar(u.correo) === clave);
}

export function runExiste(run) {
  const clave = String(run ?? '').trim().toUpperCase();
  return obtenerUsuarios().some((u) => String(u.run).toUpperCase() === clave);
}

// Registro público: siempre queda como cliente
export function registrarUsuario(usuario) {
  const usuarios = obtenerUsuarios();
  usuarios.push({ ...usuario, tipoUsuario: 'cliente' });
  escribir(CLAVE_USUARIOS, usuarios);
}

// Crear o editar desde el panel admin. Si se edita, se pasa el correo original.
export function guardarUsuarioAdmin(usuario, correoOriginal = null) {
  const usuarios = obtenerUsuarios();
  const indice = correoOriginal
    ? usuarios.findIndex((u) => normalizar(u.correo) === normalizar(correoOriginal))
    : -1;

  if (indice >= 0) usuarios[indice] = usuario;
  else usuarios.push(usuario);
  escribir(CLAVE_USUARIOS, usuarios);

  // Si el admin se editó a sí mismo, la sesión se mantiene al día (conservando el token)
  const sesion = obtenerSesion();
  if (sesion && correoOriginal && normalizar(sesion.correo) === normalizar(correoOriginal)) {
    escribir(CLAVE_SESION, {
      ...sesion,
      nombre: usuario.nombre,
      correo: usuario.correo,
      tipoUsuario: usuario.tipoUsuario,
    });
  }
}

// ---------- Sesión ----------

// Guarda la sesión con los datos que devuelve el backend tras un login correcto
// (incluye el token JWT, que UsuarioService envía en cada petición)
export function guardarSesion(usuario) {
  const sesion = {
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    tipoUsuario: usuario.tipoUsuario,
    token: usuario.token,
  };
  escribir(CLAVE_SESION, sesion);
  return sesion;
}

// Respaldo local (ya no se usa: el login real lo hace el backend)
export function iniciarSesion(correo, contrasena) {
  const usuario = obtenerUsuarios().find(
    (u) => normalizar(u.correo) === normalizar(correo) && u.contrasena === contrasena
  );
  if (!usuario) return null;

  const sesion = { nombre: usuario.nombre, correo: usuario.correo, tipoUsuario: usuario.tipoUsuario };
  escribir(CLAVE_SESION, sesion);
  return sesion;
}

export const obtenerSesion = () => leer(CLAVE_SESION, null);

export function cerrarSesion() {
  try {
    localStorage.removeItem(CLAVE_SESION);
  } catch {
    /* se ignora */
  }
}