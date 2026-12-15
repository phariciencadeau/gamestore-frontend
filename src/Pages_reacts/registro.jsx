import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './styles.css';
import {
  validarRequerido,
  validarLargo,
  validarCorreo,
  validarRun,
  validarContrasena,
} from '../utils/validaciones';
import UsuarioService from '../services/UsuarioService'; // CAMBIO 1: ya no se importa correoExiste, runExiste ni registrarUsuario
import { REGIONES } from '../utils/regiones';

const VALORES_INICIALES = {
  run: '',
  nombre: '',
  apellidos: '',
  correo: '',
  fechaNacimiento: '',
  contrasena: '',
  confirmar: '',
  region: '',
  comuna: '',
  direccion: '',
};

// Un validador por campo. Reciben todos los valores (confirmar necesita la contraseña)
// y devuelven el mensaje de error ("" = sin error).
// CAMBIO 2: se quitaron las comprobaciones de RUN y correo repetidos; ahora las hace el backend.
const validadores = {
  run: (v) => {
    if (!validarRequerido(v.run)) return 'El RUN es obligatorio.';
    if (!validarRun(v.run))
      return 'RUN inválido: sin puntos ni guion, 7 a 9 caracteres y dígito verificador correcto. Ej: 123456785';
    return '';
  },
  nombre: (v) =>
    !validarRequerido(v.nombre) || !validarLargo(v.nombre, null, 50)
      ? 'Requerido, máximo 50 caracteres.'
      : '',
  apellidos: (v) =>
    !validarRequerido(v.apellidos) || !validarLargo(v.apellidos, null, 100)
      ? 'Requerido, máximo 100 caracteres.'
      : '',
  correo: (v) => {
    if (!validarRequerido(v.correo) || !validarLargo(v.correo, null, 100))
      return 'Requerido, máximo 100 caracteres.';
    if (!validarCorreo(v.correo)) return 'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.';
    return '';
  },
  contrasena: (v) => (!validarContrasena(v.contrasena) ? 'Entre 4 y 10 caracteres.' : ''),
  confirmar: (v) =>
    !validarRequerido(v.confirmar) || v.confirmar !== v.contrasena ? 'Las contraseñas no coinciden.' : '',
  region: (v) => (!validarRequerido(v.region) ? 'Selecciona una región.' : ''),
  comuna: (v) => (!validarRequerido(v.comuna) ? 'Selecciona una comuna.' : ''),
  direccion: (v) =>
    !validarRequerido(v.direccion) || !validarLargo(v.direccion, null, 300)
      ? 'Requerido, máximo 300 caracteres.'
      : '',
};

function Registro() {
  const [formData, setFormData] = useState(VALORES_INICIALES);
  const [errors, setErrors] = useState({});
  const [mensajeExito, setMensajeExito] = useState('');
  const [errorServidor, setErrorServidor] = useState(''); // CAMBIO 3
  const [enviando, setEnviando] = useState(false);         // CAMBIO 3

  // Las comunas dependen de la región elegida (select en cascada)
  const comunas = REGIONES.find((r) => r.nombre === formData.region)?.comunas ?? [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nuevos = { ...formData, [name]: value };
    const cambios = {};

    // Si cambia la región, la comuna anterior ya no sirve
    if (name === 'region') {
      nuevos.comuna = '';
      cambios.comuna = '';
    }

    setFormData(nuevos);

    // Validación en tiempo real del campo que cambió
    if (validadores[name]) cambios[name] = validadores[name](nuevos);
    // Si cambia la contraseña, hay que revisar de nuevo la confirmación
    if (name === 'contrasena' && nuevos.confirmar !== '') cambios.confirmar = validadores.confirmar(nuevos);

    setErrors((prev) => ({ ...prev, ...cambios }));
    setMensajeExito('');
    setErrorServidor('');
  };

  // CAMBIO 4: ahora es async y registra en el backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensajeExito('');
    setErrorServidor('');

    const nuevosErrores = {};
    Object.keys(validadores).forEach((campo) => {
      nuevosErrores[campo] = validadores[campo](formData);
    });
    setErrors(nuevosErrores);
    if (Object.values(nuevosErrores).some(Boolean)) return;

    setEnviando(true);
    try {
      await UsuarioService.registro({
        run: formData.run.trim().toUpperCase(),
        nombre: formData.nombre.trim(),
        apellidos: formData.apellidos.trim(),
        correo: formData.correo.trim(),
        fechaNacimiento: formData.fechaNacimiento,
        contrasena: formData.contrasena,
        region: formData.region,
        comuna: formData.comuna,
        direccion: formData.direccion.trim(),
      });

      setMensajeExito('Cuenta creada correctamente. Ya puedes iniciar sesión.');
      setFormData(VALORES_INICIALES);
      setErrors({});
    } catch (error) {
      // CAMBIO 5: errores que devuelve el backend
      const mensaje = error.response?.data?.message;
      if (error.response?.status === 409) {
        // 409 = RUN o correo repetido
        if (mensaje && mensaje.includes('RUN')) {
          setErrors((prev) => ({ ...prev, run: mensaje }));
        } else {
          setErrors((prev) => ({ ...prev, correo: mensaje || 'Ya existe una cuenta con este correo.' }));
        }
      } else if (error.response) {
        setErrorServidor(mensaje || 'No se pudo crear la cuenta.');
      } else {
        setErrorServidor('No se pudo conectar con el servidor.');
      }
    } finally {
      setEnviando(false);
    }
  };

  // "con-error" es la clase que hace visible el mensaje en styles.css
  const claseCampo = (nombre) => `campo ${errors[nombre] ? 'con-error' : ''}`;

  return (
    <section className="pagina-simple contenedor">
      <div className="row justify-content-center">
      <div className="col-12 col-md-10 col-lg-8 col-xl-6">
        <h1 style={{ textAlign: 'center' }}>Registro de usuario</h1>

        <form className="formulario formulario--ancho" id="form-registro" onSubmit={handleSubmit} noValidate>
          {mensajeExito && (
            <div className="mensaje-exito visible">
              {mensajeExito} <Link to="/login" style={{ textDecoration: 'underline' }}>Ir a iniciar sesión</Link>
            </div>
          )}

          {errorServidor && <p style={{ color: 'red' }}>{errorServidor}</p>}

          <div className={claseCampo('run')} id="campo-run">
            <label htmlFor="run">RUN (sin puntos ni guion)</label>
            <input
              type="text"
              id="run"
              name="run"
              autoComplete="off"
              maxLength="9"
              placeholder="123456785"
              value={formData.run}
              onChange={handleChange}
            />
            <span className="campo__error">{errors.run}</span>
          </div>

          <div className={claseCampo('nombre')} id="campo-nombre">
            <label htmlFor="nombre">Nombre completo</label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              autoComplete="given-name"
              maxLength="50"
              value={formData.nombre}
              onChange={handleChange}
            />
            <span className="campo__error">{errors.nombre}</span>
          </div>

          <div className={claseCampo('apellidos')} id="campo-apellidos">
            <label htmlFor="apellidos">Apellidos</label>
            <input
              type="text"
              id="apellidos"
              name="apellidos"
              autoComplete="family-name"
              maxLength="100"
              value={formData.apellidos}
              onChange={handleChange}
            />
            <span className="campo__error">{errors.apellidos}</span>
          </div>

          <div className={claseCampo('correo')} id="campo-correo">
            <label htmlFor="correo">Correo</label>
            <input
              type="email"
              id="correo"
              name="correo"
              autoComplete="email"
              maxLength="100"
              value={formData.correo}
              onChange={handleChange}
            />
            <span className="campo__error">{errors.correo}</span>
          </div>

          <div className="campo" id="campo-fecha-nacimiento">
            <label htmlFor="fecha-nacimiento">Fecha de nacimiento (opcional)</label>
            <input
              type="date"
              id="fecha-nacimiento"
              name="fechaNacimiento"
              autoComplete="bday"
              value={formData.fechaNacimiento}
              onChange={handleChange}
            />
          </div>

          <div className={claseCampo('contrasena')} id="campo-contrasena">
            <label htmlFor="contrasena">Contraseña</label>
            <input
              type="password"
              id="contrasena"
              name="contrasena"
              autoComplete="new-password"
              maxLength="10"
              value={formData.contrasena}
              onChange={handleChange}
            />
            <span className="campo__error">{errors.contrasena}</span>
          </div>

          <div className={claseCampo('confirmar')} id="campo-confirmar">
            <label htmlFor="confirmar">Confirmar contraseña</label>
            <input
              type="password"
              id="confirmar"
              name="confirmar"
              autoComplete="new-password"
              maxLength="10"
              value={formData.confirmar}
              onChange={handleChange}
            />
            <span className="campo__error">{errors.confirmar}</span>
          </div>

          <div className="row g-3">
            <div className={`${claseCampo('region')} col-12 col-md-6`} id="campo-region">
              <label htmlFor="region">Región</label>
              <select id="region" name="region" autoComplete="address-level1" value={formData.region} onChange={handleChange}>
                <option value="">-- Seleccione la región --</option>
                {REGIONES.map((r) => (
                  <option key={r.nombre} value={r.nombre}>{r.nombre}</option>
                ))}
              </select>
              <span className="campo__error">{errors.region}</span>
            </div>

            <div className={`${claseCampo('comuna')} col-12 col-md-6`} id="campo-comuna">
              <label htmlFor="comuna">Comuna</label>
              <select id="comuna" name="comuna" autoComplete="address-level2" value={formData.comuna} onChange={handleChange}>
                <option value="">-- Seleccione la comuna --</option>
                {comunas.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <span className="campo__error">{errors.comuna}</span>
            </div>
          </div>

          <div className={claseCampo('direccion')} id="campo-direccion">
            <label htmlFor="direccion">Dirección</label>
            <input
              type="text"
              id="direccion"
              name="direccion"
              autoComplete="street-address"
              maxLength="300"
              value={formData.direccion}
              onChange={handleChange}
            />
            <span className="campo__error">{errors.direccion}</span>
          </div>

          <button type="submit" className="boton-primario" disabled={enviando}>
            {enviando ? 'Registrando…' : 'Registrar'}
          </button>
        </form>
      </div>
      </div>
    </section>
  );
}

export default Registro;