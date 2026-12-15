import UsuarioService from '../services/UsuarioService';

// Renovación del token JWT: mientras la aplicación está abierta, se pide un token nuevo
// cada pocos minutos (el token dura 1 hora). Si el servidor responde 401, la sesión ya
// venció o no es válida: se borra y, si el usuario está en el panel, vuelve al login.
const CLAVE = 'gamestore_sesion';
const CADA_MINUTOS = 10;

function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE));
  } catch (error) {
    return null;
  }
}

export async function renovarSesion() {
  const sesion = leerSesion();
  if (!sesion || !sesion.token) return;

  try {
    const { data } = await UsuarioService.refresh();
    localStorage.setItem(
      CLAVE,
      JSON.stringify({ ...sesion, token: data.token, nombre: data.nombre, tipoUsuario: data.tipoUsuario })
    );
  } catch (error) {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem(CLAVE);
      if (window.location.pathname === '/admin') window.location.assign('/login');
    }
  }
}

export function iniciarRenovacionSesion() {
  renovarSesion();
  return setInterval(renovarSesion, CADA_MINUTOS * 60 * 1000);
}