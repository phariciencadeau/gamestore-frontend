// Funciones de validación reutilizables (Login, Registro y Admin).

export const validarRequerido = (valor) => String(valor ?? '').trim().length > 0;

// min / max pueden ser null para "sin límite"
export function validarLargo(valor, min = null, max = null) {
  const largo = String(valor ?? '').trim().length;
  if (min !== null && largo < min) return false;
  if (max !== null && largo > max) return false;
  return true;
}

const DOMINIOS_PERMITIDOS = ['@duoc.cl', '@profesor.duoc.cl', '@gmail.com'];

export function validarCorreo(correo) {
  const c = String(correo ?? '').trim().toLowerCase();
  const formatoOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);
  return formatoOk && DOMINIOS_PERMITIDOS.some((dominio) => c.endsWith(dominio));
}

export const validarContrasena = (valor) => validarLargo(valor, 4, 10);

// Dígito verificador chileno (módulo 11)
export function calcularDv(cuerpo) {
  let suma = 0;
  let multiplicador = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resto = 11 - (suma % 11);
  if (resto === 11) return '0';
  if (resto === 10) return 'K';
  return String(resto);
}

// RUN sin puntos ni guion: entre 7 y 9 caracteres (6 a 8 dígitos + dígito verificador).
// Ej: 19011022K. Igual que la regla del backend.
export function validarRun(run) {
  const r = String(run ?? '').trim().toUpperCase();
  if (!/^\d{6,8}[0-9K]$/.test(r)) return false;
  return calcularDv(r.slice(0, -1)) === r.slice(-1);
}