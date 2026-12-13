import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { obtenerSesion, cerrarSesion } from '../utils/sesion';

const ROLES_PANEL = ['administrador', 'vendedor'];

const estilos = {
  pagina: { minHeight: '100vh', background: '#12141c', color: '#fff' },
  tarjeta: {
    background: '#1a1f2e',
    border: '1px solid #2a3042',
    borderRadius: 16,
  },
  boton: {
    background: '#ff3d80',
    color: '#111',
    border: 'none',
  },
};

function Home() {
  const navigate = useNavigate();
  const sesion = obtenerSesion();

  const salir = () => {
    cerrarSesion();
    navigate('/login');
  };

  return (
    <div className="container-fluid d-flex align-items-center justify-content-center px-3" style={estilos.pagina}>
      <div className="row w-100 justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-4">
          <div className="p-4 p-md-5 text-center" style={estilos.tarjeta}>
            <h1>GameStore</h1>
            {sesion ? (
              <>
                <p className="mx-auto">Bienvenido, {sesion.nombre}.</p>
                <p className="mx-auto" style={{ opacity: 0.7 }}>Tu rol: {sesion.tipoUsuario}</p>
                <p className="mx-auto" style={{ opacity: 0.7 }}>
                  Aquí irá la tienda (productos y carrito), a cargo del resto del equipo.
                </p>
                <div className="d-flex flex-wrap justify-content-center gap-2 mt-3">
                  {ROLES_PANEL.includes(sesion.tipoUsuario) && (
                    <Link to="/admin" className="btn fw-bold" style={estilos.boton}>Ir al panel</Link>
                  )}
                  <button type="button" className="btn fw-bold" style={estilos.boton} onClick={salir}>
                    Cerrar sesión
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="mx-auto">Inicia sesión o crea tu cuenta para continuar.</p>
                <div className="d-flex flex-wrap justify-content-center gap-2 mt-3">
                  <Link to="/login" className="btn fw-bold" style={estilos.boton}>Iniciar sesión</Link>
                  <Link to="/registro" className="btn fw-bold" style={estilos.boton}>Registrarse</Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;