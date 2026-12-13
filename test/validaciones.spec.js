import {
  validarRequerido,
  validarLargo,
  validarCorreo,
  validarContrasena,
  validarRun,
} from '../src/utils/validaciones';

describe('validaciones.js', () => {
  describe('validarRequerido', () => {
    it('rechaza un texto vacío', () => {
      expect(validarRequerido('')).toBeFalse();
    });

    it('rechaza un texto con solo espacios', () => {
      expect(validarRequerido('    ')).toBeFalse();
    });

    it('acepta un texto con contenido', () => {
      expect(validarRequerido('GameStore')).toBeTrue();
    });
  });

  describe('validarLargo(valor, min, max)', () => {
    it('acepta un largo dentro del rango', () => {
      expect(validarLargo('hola', 2, 10)).toBeTrue();
    });

    it('rechaza un texto más corto que el mínimo', () => {
      expect(validarLargo('a', 2, 10)).toBeFalse();
    });

    it('rechaza un texto más largo que el máximo', () => {
      expect(validarLargo('x'.repeat(11), 2, 10)).toBeFalse();
    });

    it('acepta exactamente el mínimo y el máximo', () => {
      expect(validarLargo('ab', 2, 10)).toBeTrue();
      expect(validarLargo('x'.repeat(10), 2, 10)).toBeTrue();
    });

    it('permite no indicar mínimo (null)', () => {
      expect(validarLargo('x'.repeat(50), null, 50)).toBeTrue();
      expect(validarLargo('x'.repeat(51), null, 50)).toBeFalse();
    });
  });

  describe('validarCorreo', () => {
    it('acepta los tres dominios permitidos', () => {
      expect(validarCorreo('ana@duoc.cl')).toBeTrue();
      expect(validarCorreo('carlos@profesor.duoc.cl')).toBeTrue();
      expect(validarCorreo('maria@gmail.com')).toBeTrue();
    });

    it('rechaza un dominio no permitido', () => {
      expect(validarCorreo('pedro@hotmail.com')).toBeFalse();
    });

    it('rechaza un correo sin arroba', () => {
      expect(validarCorreo('anaduoc.cl')).toBeFalse();
    });

    it('rechaza un correo sin nombre de usuario', () => {
      expect(validarCorreo('@gmail.com')).toBeFalse();
    });
  });

  describe('validarContrasena (4 a 10 caracteres)', () => {
    it('rechaza una contraseña de 3 caracteres', () => {
      expect(validarContrasena('abc')).toBeFalse();
    });

    it('acepta los límites: 4 y 10 caracteres', () => {
      expect(validarContrasena('abcd')).toBeTrue();
      expect(validarContrasena('abcdefghij')).toBeTrue();
    });

    it('rechaza una contraseña de 11 caracteres', () => {
      expect(validarContrasena('abcdefghijk')).toBeFalse();
    });

    it('rechaza una contraseña vacía', () => {
      expect(validarContrasena('')).toBeFalse();
    });
  });

  describe('validarRun (módulo 11)', () => {
    it('acepta RUN con dígito verificador correcto', () => {
      expect(validarRun('123456785')).toBeTrue();
      expect(validarRun('155001046')).toBeTrue();
      expect(validarRun('111111111')).toBeTrue();
    });

    it('acepta un RUN cuyo dígito verificador es K', () => {
      expect(validarRun('10000013K')).toBeTrue();
    });

    it('rechaza un dígito verificador incorrecto', () => {
      expect(validarRun('123456780')).toBeFalse();
      expect(validarRun('199999999')).toBeFalse();
    });

    it('rechaza RUN con puntos o guion', () => {
      expect(validarRun('12.345.678-5')).toBeFalse();
      expect(validarRun('12345678-5')).toBeFalse();
    });

    it('rechaza RUN demasiado corto o con letras', () => {
      expect(validarRun('12345')).toBeFalse();
      expect(validarRun('ABCDEFGHI')).toBeFalse();
    });
  });
});