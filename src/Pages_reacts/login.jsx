import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './styles.css';
import { validarRequerido, validarLargo, validarCorreo } from '../utils/validaciones';
import { guardarSesion } from '../utils/sesion';          // CAMBIO 1: antes importaba iniciarSesion
import UsuarioService from '../services/UsuarioService';  // CAMBIO 1: nuevo import

// Cada regla devuelve el mensaje de error ("" = sin error)
function errorCorreo(valor) {
  if (!validarRequerido(valor)) return 'El correo es obligatorio.';
  if (!validarLargo(valor, null, 100)) return 'Máximo 100 caracteres.';
  if (!validarCorreo(valor)) return 'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.';
  return '';
}

function errorContrasena(valor) {
  if (!validarRequerido(valor)) return 'La contraseña es obligatoria.';
  if (!validarLargo(valor, 4, 10)) return 'Debe tener entre 4 y 10 caracteres.';
  return '';
}

function Login() {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [errors, setErrors] = useState({ correo: '', contrasena: '' });
  const [mensajeExito, setMensajeExito] = useState('');

  const navigate = useNavigate();
  const temporizador = useRef(null);

  // Si el usuario sale de la página antes de la redirección, se cancela
  useEffect(() => () => clearTimeout(temporizador.current), []);

  // Validación en tiempo real, igual que en la versión HTML
  const handleCorreo = (e) => {
    setCorreo(e.target.value);
    setErrors((prev) => ({ ...prev, correo: errorCorreo(e.target.value) }));
  };

  const handleContrasena = (e) => {
    setContrasena(e.target.value);
    setErrors((prev) => ({ ...prev, contrasena: errorContrasena(e.target.value) }));
  };

  // CAMBIO 2: ahora es async y valida contra el backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensajeExito('');

    const nuevos = { correo: errorCorreo(correo), contrasena: errorContrasena(contrasena) };
    setErrors(nuevos);
    if (nuevos.correo || nuevos.contrasena) return;

    try {
      const respuesta = await UsuarioService.login(correo.trim(), contrasena);
      const sesion = respuesta.data;
      guardarSesion(sesion);

      setMensajeExito(`Bienvenido, ${sesion.nombre}. Redirigiendo…`);
      temporizador.current = setTimeout(() => {
        if (sesion.tipoUsuario === 'administrador' || sesion.tipoUsuario === 'vendedor') {
          navigate('/admin');
        } else {
          navigate('/');
        }
      }, 900);
    } catch (error) {
      // CAMBIO 3: errores del backend
      const mensaje =
        error.response?.status === 401
          ? 'Correo o contraseña incorrectos.'
          : 'No se pudo conectar con el servidor.';
      setErrors((prev) => ({ ...prev, contrasena: mensaje }));
    }
  };

  return (
    <section className="pagina-simple contenedor">
      <div className="row justify-content-center">
      <div className="col-12 col-sm-10 col-md-8 col-lg-5 col-xl-4">
        <h1 style={{ textAlign: 'center' }}>GameStore</h1>

        <form className="formulario" id="form-login" onSubmit={handleSubmit} noValidate>
          {mensajeExito && (
            <div className="mensaje-exito visible" id="login-exito">
              {mensajeExito}
            </div>
          )}

          {/* "con-error" es la clase que hace visible el mensaje en styles.css */}
          <div className={`campo ${errors.correo ? 'con-error' : ''}`} id="campo-correo">
            <label htmlFor="correo">Correo</label>
            <input
              type="email"
              id="correo"
              name="correo"
              autoComplete="username"
              maxLength="100"
              value={correo}
              onChange={handleCorreo}
            />
            <span className="campo__error">{errors.correo}</span>
          </div>

          <div className={`campo ${errors.contrasena ? 'con-error' : ''}`} id="campo-contrasena">
            <label htmlFor="contrasena">Contraseña</label>
            <input
              type="password"
              id="contrasena"
              name="contrasena"
              autoComplete="current-password"
              maxLength="10"
              value={contrasena}
              onChange={handleContrasena}
            />
            <span className="campo__error">{errors.contrasena}</span>
          </div>

          <button type="submit" className="boton-primario">
            Iniciar sesión
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.9rem' }}>
          ¿No tienes cuenta?{' '}
          <Link to="/register" style={{ color: 'var(--color-accent-2)' }}>Regístrate</Link>
        </p>

        <p className="campo__ayuda" style={{ textAlign: 'center', marginTop: '24px' }}>
          Admin de prueba: admin@duoc.cl / admin123
        </p>
      </div>
      </div>
    </section>
  );
}

export default Login;