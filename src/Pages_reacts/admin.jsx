import React, { useState, useEffect } from 'react'; // CAMBIO 1: se agrega useEffect
import { Navigate, useNavigate } from 'react-router-dom';
import './admin.css';
import AdminModal from './AdminModal';
// CAMBIO 1: ya no se importa obtenerUsuarios ni guardarUsuarioAdmin; se agrega guardarSesion
import { obtenerSesion, cerrarSesion, guardarSesion } from '../utils/sesion';
import UsuarioService from '../services/UsuarioService'; // CAMBIO 1
import {
  obtenerProductos,
  guardarProducto,
  eliminarProducto,
  obtenerBlogs,
  guardarBlog,
  eliminarBlog,
  formatearPrecio,
} from '../utils/adminData';
import {
  validarRequerido,
  validarLargo,
  validarCorreo,
  validarContrasena,
  validarRun,
} from '../utils/validaciones';
import { REGIONES } from '../utils/regiones';

const ROLES_PANEL = ['administrador', 'vendedor'];

const PLATAFORMAS = [
  { value: 'pc', label: 'PC' },
  { value: 'ps5', label: 'PS5' },
  { value: 'ps4', label: 'PS4' },
  { value: 'xbox', label: 'Xbox' },
  { value: 'switch', label: 'Switch' },
];
const ROLES = [
  { value: 'administrador', label: 'Administrador' },
  { value: 'vendedor', label: 'Vendedor' },
  { value: 'cliente', label: 'Cliente' },
];
const ESTADOS_BLOG = [
  { value: 'published', label: 'Publicado' },
  { value: 'draft', label: 'Borrador' },
];
const OPCIONES_REGION = REGIONES.map((r) => ({ value: r.nombre, label: r.nombre }));
const opcionesComuna = (v) =>
  (REGIONES.find((r) => r.nombre === v.region)?.comunas ?? []).map((c) => ({ value: c, label: c }));

const etiquetaRol = (valor) => ROLES.find((r) => r.value === valor)?.label ?? valor;

function estadoStock(p) {
  if (p.stock <= 0) return { clase: 'critical', texto: 'Agotado' };
  if (p.stock <= p.stockCritico) return { clase: 'warning', texto: 'Stock crítico' };
  return { clase: 'available', texto: 'Disponible' };
}

const iniciales = (nombre) =>
  String(nombre ?? '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'US';

const esEntero = (texto) => texto !== '' && Number.isInteger(Number(texto)) && Number(texto) >= 0;

// ---------------------------------------------------------------------------
// Guardia de ruta: reemplaza a protegerAdmin() del proyecto HTML.
// Sin sesión -> /login. Cliente -> tienda. Admin y vendedor entran al panel.
// ---------------------------------------------------------------------------
function Admin() {
  const sesion = obtenerSesion();
  if (!sesion) return <Navigate to="/login" replace />;
  if (!ROLES_PANEL.includes(sesion.tipoUsuario)) return <Navigate to="/" replace />;
  return <PanelAdmin sesion={sesion} />;
}

function PanelAdmin({ sesion }) {
  const esAdmin = sesion.tipoUsuario === 'administrador';
  const navigate = useNavigate();

  const [currentView, setCurrentView] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [productos, setProductos] = useState(obtenerProductos);
  const [blogs, setBlogs] = useState(obtenerBlogs);
  const [menuAbierto, setMenuAbierto] = useState(false); // menú lateral en pantallas chicas (Bootstrap)
  const [modal, setModal] = useState(null); // { tipo: 'producto' | 'blog' | 'usuario', item: objeto | null }

  // CAMBIO 2: los usuarios ahora vienen del backend
  const [usuarios, setUsuarios] = useState([]);
  const [errorUsuarios, setErrorUsuarios] = useState('');

  const cargarUsuarios = async () => {
    try {
      const res = await UsuarioService.getAll();
      setUsuarios(res.data);
      setErrorUsuarios('');
    } catch (e) {
      setErrorUsuarios('No se pudo conectar con el servidor. ¿Está encendido el backend?');
    }
  };

  useEffect(() => {
    if (esAdmin) cargarUsuarios();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esAdmin]);

  const handleLogout = () => {
    cerrarSesion();
    navigate('/login');
  };

  // ---------- Búsqueda (filtra lo que se está viendo) ----------
  const texto = searchTerm.trim().toLowerCase();
  const productosFiltrados = productos.filter(
    (p) => !texto || p.nombre.toLowerCase().includes(texto) || p.id.toLowerCase().includes(texto)
  );
  const blogsFiltrados = blogs.filter((b) => !texto || b.titulo.toLowerCase().includes(texto));
  const usuariosFiltrados = usuarios.filter(
    (u) =>
      !texto ||
      `${u.nombre} ${u.apellidos || ''}`.toLowerCase().includes(texto) ||
      u.correo.toLowerCase().includes(texto) ||
      String(u.run).toLowerCase().includes(texto)
  );

  const criticos = productos.filter((p) => p.stock <= p.stockCritico).length;
  const publicados = blogs.filter((b) => b.estado === 'published').length;

  // ---------- Acciones de borrado ----------
  const borrarProducto = (p) => {
    if (window.confirm(`¿Eliminar "${p.nombre}"? Esta acción no se puede deshacer.`)) {
      eliminarProducto(p.id);
      setProductos(obtenerProductos());
    }
  };

  const borrarBlog = (b) => {
    if (window.confirm(`¿Eliminar "${b.titulo}"? Esta acción no se puede deshacer.`)) {
      eliminarBlog(b.id);
      setBlogs(obtenerBlogs());
    }
  };

  // CAMBIO 3: eliminar usuario en el backend
  const borrarUsuario = async (u) => {
    if (u.correo === sesion.correo) {
      alert('No puedes eliminar tu propia cuenta.');
      return;
    }
    if (window.confirm(`¿Eliminar a "${u.nombre}"? Esta acción no se puede deshacer.`)) {
      try {
        await UsuarioService.delete(u.id);
        await cargarUsuarios();
      } catch (e) {
        alert(e.response?.data?.message || 'No se pudo eliminar el usuario.');
      }
    }
  };

  // ---------- Configuración de cada modal ----------
  const propsModalProducto = (item) => {
    const validar = (v) => {
      const e = {};
      if (!validarRequerido(v.id) || !validarLargo(v.id, 3, null)) {
        e.id = 'Mínimo 3 caracteres.';
      } else if (
        productos.some((p) => p.id.toLowerCase() === v.id.trim().toLowerCase() && p.id !== item?.id)
      ) {
        e.id = 'Ya existe un producto con ese código.';
      }
      if (!validarRequerido(v.nombre) || !validarLargo(v.nombre, null, 100))
        e.nombre = 'Requerido, máximo 100 caracteres.';
      if (!validarRequerido(v.plataforma)) e.plataforma = 'Selecciona una plataforma.';
      if (v.precio === '' || isNaN(Number(v.precio)) || Number(v.precio) < 0)
        e.precio = 'Requerido, mínimo 0.';
      if (!esEntero(v.stock)) e.stock = 'Requerido, entero, mínimo 0.';
      if (v.stockCritico !== '' && !esEntero(v.stockCritico)) e.stockCritico = 'Debe ser un entero, mínimo 0.';
      return e;
    };

    return {
      titulo: item ? 'Editar producto' : 'Nuevo producto',
      campos: [
        { name: 'id', label: 'Código', ayuda: 'Mínimo 3 caracteres.' },
        { name: 'nombre', label: 'Nombre', maxLength: 100 },
        { name: 'plataforma', label: 'Plataforma', opciones: PLATAFORMAS },
        { name: 'precio', label: 'Precio', tipo: 'number', ayuda: '0 = producto gratis.' },
        { name: 'stock', label: 'Stock', tipo: 'number' },
        { name: 'stockCritico', label: 'Stock crítico (opcional)', tipo: 'number', ayuda: 'Por defecto 3.' },
      ],
      valoresIniciales: item
        ? {
            id: item.id,
            nombre: item.nombre,
            plataforma: item.plataforma,
            precio: String(item.precio),
            stock: String(item.stock),
            stockCritico: String(item.stockCritico ?? ''),
          }
        : { id: '', nombre: '', plataforma: '', precio: '', stock: '', stockCritico: '' },
      validar,
      onGuardar: (v) => {
        guardarProducto(
          {
            id: v.id.trim(),
            nombre: v.nombre.trim(),
            plataforma: v.plataforma,
            precio: Number(v.precio),
            stock: parseInt(v.stock, 10),
            stockCritico: v.stockCritico === '' ? 3 : parseInt(v.stockCritico, 10),
          },
          item?.id ?? null
        );
        setProductos(obtenerProductos());
        setModal(null);
      },
    };
  };

  const propsModalBlog = (item) => ({
    titulo: item ? 'Editar blog' : 'Nuevo blog',
    campos: [
      { name: 'titulo', label: 'Título', completo: true, maxLength: 150 },
      { name: 'estado', label: 'Estado', opciones: ESTADOS_BLOG },
    ],
    valoresIniciales: item ? { titulo: item.titulo, estado: item.estado } : { titulo: '', estado: 'draft' },
    validar: (v) => {
      const e = {};
      if (!validarRequerido(v.titulo) || !validarLargo(v.titulo, null, 150))
        e.titulo = 'Requerido, máximo 150 caracteres.';
      if (!validarRequerido(v.estado)) e.estado = 'Selecciona un estado.';
      return e;
    },
    onGuardar: (v) => {
      guardarBlog({ titulo: v.titulo.trim(), estado: v.estado }, item?.id ?? null);
      setBlogs(obtenerBlogs());
      setModal(null);
    },
  });

  const propsModalUsuario = (item) => {
    const validar = (v) => {
      const e = {};
      const runNuevo = v.run.trim().toUpperCase();
      const correoNuevo = v.correo.trim().toLowerCase();

      if (!validarRequerido(v.run) || !validarRun(v.run)) {
        e.run = 'RUN inválido: sin puntos ni guion, 7 a 9 caracteres y dígito verificador correcto.';
      } else if (usuarios.some((u) => String(u.run).toUpperCase() === runNuevo && u.correo !== item?.correo)) {
        e.run = 'Ya existe un usuario con este RUN.';
      }
      if (!validarRequerido(v.nombre) || !validarLargo(v.nombre, null, 50))
        e.nombre = 'Requerido, máximo 50 caracteres.';
      if (!validarRequerido(v.apellidos) || !validarLargo(v.apellidos, null, 100))
        e.apellidos = 'Requerido, máximo 100 caracteres.';
      if (!validarRequerido(v.correo) || !validarLargo(v.correo, null, 100) || !validarCorreo(v.correo)) {
        e.correo = 'Correo @duoc.cl, @profesor.duoc.cl o @gmail.com.';
      } else if (usuarios.some((u) => u.correo.toLowerCase() === correoNuevo && u.correo !== item?.correo)) {
        e.correo = 'Ya existe una cuenta con este correo.';
      }
      if (!validarRequerido(v.tipoUsuario)) e.tipoUsuario = 'Selecciona un tipo de usuario.';
      // Al editar, dejar la contraseña en blanco significa "no cambiarla"
      if (!(item && v.contrasena === '') && !validarContrasena(v.contrasena))
        e.contrasena = 'Entre 4 y 10 caracteres.';
      if (!validarRequerido(v.region)) e.region = 'Selecciona una región.';
      if (!validarRequerido(v.comuna)) e.comuna = 'Selecciona una comuna.';
      if (!validarRequerido(v.direccion) || !validarLargo(v.direccion, null, 300))
        e.direccion = 'Requerido, máximo 300 caracteres.';
      return e;
    };

    return {
      titulo: item ? 'Editar usuario' : 'Nuevo usuario',
      campos: [
        { name: 'run', label: 'RUN', maxLength: 9, placeholder: '123456785' },
        { name: 'tipoUsuario', label: 'Tipo de usuario', opciones: ROLES },
        { name: 'nombre', label: 'Nombre', maxLength: 50 },
        { name: 'apellidos', label: 'Apellidos', maxLength: 100 },
        { name: 'correo', label: 'Correo', tipo: 'email', maxLength: 100, completo: true },
        {
          name: 'contrasena',
          label: 'Contraseña',
          tipo: 'password',
          maxLength: 10,
          completo: true,
          ayuda: item ? 'Déjala en blanco para no cambiarla.' : 'Entre 4 y 10 caracteres.',
        },
        { name: 'region', label: 'Región', opciones: OPCIONES_REGION, reinicia: 'comuna' },
        { name: 'comuna', label: 'Comuna', opciones: opcionesComuna },
        { name: 'direccion', label: 'Dirección', maxLength: 300, completo: true },
      ],
      valoresIniciales: item
        ? {
            run: item.run,
            tipoUsuario: item.tipoUsuario,
            nombre: item.nombre,
            apellidos: item.apellidos || '',
            correo: item.correo,
            contrasena: '',
            region: item.region || '',
            comuna: item.comuna || '',
            direccion: item.direccion || '',
          }
        : {
            run: '', tipoUsuario: '', nombre: '', apellidos: '', correo: '',
            contrasena: '', region: '', comuna: '', direccion: '',
          },
      validar,
      // CAMBIO 4: crear y editar llaman al backend; si el admin se edita a sí mismo, se actualiza la sesión
      onGuardar: async (v) => {
        const datos = {
          run: v.run.trim().toUpperCase(),
          nombre: v.nombre.trim(),
          apellidos: v.apellidos.trim(),
          correo: v.correo.trim(),
          contrasena: v.contrasena, // vacío al editar = no cambiarla
          tipoUsuario: v.tipoUsuario,
          region: v.region,
          comuna: v.comuna,
          direccion: v.direccion.trim(),
        };
        try {
          if (item) {
            await UsuarioService.update(item.id, datos);
            // conserva el id y el token JWT de la sesión actual
            if (item.correo === sesion.correo) {
              guardarSesion({ ...datos, id: item.id, token: sesion.token });
            }
          } else {
            await UsuarioService.create(datos);
          }
          await cargarUsuarios();
          setModal(null);
        } catch (e) {
          alert(e.response?.data?.message || 'No se pudo guardar el usuario.');
        }
      },
    };
  };

  let propsModal = null;
  if (modal?.tipo === 'producto' && esAdmin) propsModal = propsModalProducto(modal.item);
  else if (modal?.tipo === 'blog' && esAdmin) propsModal = propsModalBlog(modal.item);
  else if (modal?.tipo === 'usuario' && esAdmin) propsModal = propsModalUsuario(modal.item);

  const abrirNuevoProducto = () => setModal({ tipo: 'producto', item: null });

  // ---------- Tablas ----------
  const tablaProductos = (lista) => (
    <div className="table-wrap table-responsive">
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Plataforma</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Estado</th>
            {esAdmin && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {lista.length === 0 && (
            <tr>
              <td colSpan={esAdmin ? 7 : 6}>No hay productos que coincidan.</td>
            </tr>
          )}
          {lista.map((p) => {
            const estado = estadoStock(p);
            return (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td><span className="product-platform">{p.plataforma}</span></td>
                <td>{formatearPrecio(p.precio)}</td>
                <td>{p.stock}</td>
                <td><span className={`stock-badge ${estado.clase}`}>{estado.texto}</span></td>
                {esAdmin && (
                  <td>
                    <div className="action-group">
                      <button
                        type="button"
                        className="table-button edit"
                        onClick={() => setModal({ tipo: 'producto', item: p })}
                      >
                        Editar
                      </button>
                      <button type="button" className="table-button delete" onClick={() => borrarProducto(p)}>
                        Eliminar
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const tablaBlogs = (lista) => (
    <div className="table-wrap table-responsive">
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Título</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {lista.length === 0 && (
            <tr>
              <td colSpan={4}>No hay blogs que coincidan.</td>
            </tr>
          )}
          {lista.map((b) => (
            <tr key={b.id}>
              <td>{b.id}</td>
              <td>{b.titulo}</td>
              <td>
                <span className={`status-badge ${b.estado}`}>
                  {b.estado === 'published' ? 'Publicado' : 'Borrador'}
                </span>
              </td>
              <td>
                <div className="action-group">
                  <button
                    type="button"
                    className="table-button edit"
                    onClick={() => setModal({ tipo: 'blog', item: b })}
                  >
                    Editar
                  </button>
                  <button type="button" className="table-button delete" onClick={() => borrarBlog(b)}>
                    Eliminar
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const navItem = (vista, etiqueta) => (
    <button
      className={`nav-item ${currentView === vista ? 'active' : ''}`}
      type="button"
      onClick={() => {
        setCurrentView(vista);
        setMenuAbierto(false);
      }}
    >
      {etiqueta}
    </button>
  );

  return (
    <div className="admin-body">
      <div className="dashboard-shell">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <div>
            <div className="brand">
              <img src="/img/logogamestore.png" alt="GameStore" className="brand-mark" width="100px" height="100px" />
              <div>
                <span className="brand-name">GameStore</span>
                <small>Admin</small>
              </div>
            </div>

            {/* Bootstrap: el botón solo se ve en pantallas chicas (d-lg-none) */}
            <button
              type="button"
              className="btn btn-outline-light btn-sm d-lg-none mt-3 w-100"
              aria-expanded={menuAbierto}
              aria-controls="menu-principal"
              onClick={() => setMenuAbierto(!menuAbierto)}
            >
              ☰ Menú
            </button>

            <nav
              id="menu-principal"
              className={`nav-menu ${menuAbierto ? '' : 'd-none'} d-lg-flex`}
              aria-label="Menú principal"
            >
              {navItem('overview', 'Inicio / Resumen')}
              {navItem('products', 'Productos')}
              {esAdmin && navItem('blogs', 'Gestión de Blogs')}
              {esAdmin && navItem('users', 'Usuarios')}
              <button className="nav-item" type="button" onClick={handleLogout}>
                Cerrar Sesión
              </button>
            </nav>
          </div>

          <div className="sidebar-footer">
            <div className="admin-user">
              <div className="avatar">{iniciales(sesion.nombre)}</div>
              <div>
                <strong>{sesion.nombre}</strong>
                <small>{etiquetaRol(sesion.tipoUsuario)}</small>
              </div>
            </div>
            <button className="logout-btn" type="button" onClick={handleLogout}>
              Cerrar sesión
            </button>
          </div>
        </aside>

        {/* CONTENIDO PRINCIPAL */}
        <main className="dashboard-main">
          <header className="topbar">
            <label className="search-wrap">
              <span className="search-icon">⌕</span>
              <input
                id="dashboard-search"
                type="search"
                placeholder={esAdmin ? 'Buscar productos, blogs o usuarios...' : 'Buscar productos...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </label>

            <div className="user-panel">
              <button className="notify-btn" type="button" aria-label="Notificaciones">🔔</button>
              <div className="user-pill">
                <span className="avatar-mini">{iniciales(sesion.nombre)}</span>
                <strong>{sesion.nombre}</strong>
              </div>
            </div>
          </header>

          {/* VISTA: RESUMEN */}
          {currentView === 'overview' && (
            <section id="view-overview" className="content-view active">
              <div className="page-header">
                <div>
                  <h1>Resumen general</h1>
                  <p>Panel de administración de GameStore.</p>
                </div>
                {esAdmin && (
                  <button className="panel-btn" type="button" onClick={abrirNuevoProducto}>
                    + Nuevo producto
                  </button>
                )}
              </div>

              <section className="row g-3 mb-4" aria-label="Métricas rápidas">
                <div className="col-12 col-sm-6 col-xl-3">
                  <div className="metric-card h-100">
                    <span className="label">Productos</span>
                    <div className="metric-value">{productos.length}</div>
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-xl-3">
                  <div className="metric-card h-100">
                    <span className="label">Stock crítico</span>
                    <div className="metric-value">
                      {criticos}
                      <span className={`metric-trend ${criticos > 0 ? 'critical' : 'positive'}`}>
                        {criticos > 0 ? 'Revisar' : 'Todo bien'}
                      </span>
                    </div>
                  </div>
                </div>
                {esAdmin && (
                  <>
                    <div className="col-12 col-sm-6 col-xl-3">
                      <div className="metric-card h-100">
                        <span className="label">Blogs publicados</span>
                        <div className="metric-value">{publicados}</div>
                      </div>
                    </div>
                    <div className="col-12 col-sm-6 col-xl-3">
                      <div className="metric-card h-100">
                        <span className="label">Usuarios</span>
                        <div className="metric-value">{usuarios.length}</div>
                      </div>
                    </div>
                  </>
                )}
              </section>

              <section className="row g-3">
                <div className={esAdmin ? 'col-12 col-xl-7' : 'col-12'}>
                <article className="panel">
                  <div className="panel-header">
                    <h2>Gestión de Productos</h2>
                    <button className="panel-btn" type="button" onClick={() => setCurrentView('products')}>
                      Ver todo
                    </button>
                  </div>
                  {tablaProductos(productosFiltrados.slice(0, 5))}
                </article>
                </div>

                {esAdmin && (
                  <div className="col-12 col-xl-5">
                  <article className="panel">
                    <div className="panel-header">
                      <h2>Gestión de Blogs</h2>
                      <button
                        className="panel-btn"
                        type="button"
                        onClick={() => setModal({ tipo: 'blog', item: null })}
                      >
                        Nuevo blog
                      </button>
                    </div>
                    {tablaBlogs(blogsFiltrados.slice(0, 5))}
                  </article>
                  </div>
                )}
              </section>
            </section>
          )}

          {/* VISTA: PRODUCTOS */}
          {currentView === 'products' && (
            <section id="view-products" className="content-view active">
              <div className="page-header">
                <div>
                  <h1>Productos</h1>
                  <p>Listado completo de videojuegos disponibles.</p>
                </div>
                {esAdmin && (
                  <button className="panel-btn" type="button" onClick={abrirNuevoProducto}>
                    + Agregar producto
                  </button>
                )}
              </div>

              <article className="panel">
                <div className="panel-header">
                  <h2>Catálogo de productos</h2>
                </div>
                {tablaProductos(productosFiltrados)}
              </article>
            </section>
          )}

          {/* VISTA: BLOGS (solo administrador) */}
          {currentView === 'blogs' && esAdmin && (
            <section id="view-blogs" className="content-view active">
              <div className="page-header">
                <div>
                  <h1>Blogs</h1>
                  <p>Contenido editorial y publicaciones del sitio.</p>
                </div>
                <button
                  className="panel-btn"
                  type="button"
                  onClick={() => setModal({ tipo: 'blog', item: null })}
                >
                  + Nuevo blog
                </button>
              </div>

              <article className="panel">
                <div className="panel-header">
                  <h2>Publicaciones</h2>
                </div>
                {tablaBlogs(blogsFiltrados)}
              </article>
            </section>
          )}

          {/* VISTA: USUARIOS (solo administrador) */}
          {currentView === 'users' && esAdmin && (
            <section id="view-users" className="content-view active">
              <div className="page-header">
                <div>
                  <h1>Usuarios</h1>
                  <p>Administración de clientes y cuentas del sistema.</p>
                </div>
                <button
                  className="panel-btn"
                  type="button"
                  onClick={() => setModal({ tipo: 'usuario', item: null })}
                >
                  + Nuevo usuario
                </button>
              </div>

              <article className="panel">
                <div className="panel-header">
                  <h2>Listado de usuarios</h2>
                </div>
                {/* CAMBIO 5: aviso si el backend no responde */}
                {errorUsuarios && <p style={{ color: 'red' }}>{errorUsuarios}</p>}
                <div className="table-wrap table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>RUN</th>
                        <th>Nombre</th>
                        <th>Email</th>
                        <th>Rol</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usuariosFiltrados.length === 0 && (
                        <tr>
                          <td colSpan={5}>No hay usuarios que coincidan.</td>
                        </tr>
                      )}
                      {/* CAMBIO 5: key por id y botón Eliminar */}
                      {usuariosFiltrados.map((u) => (
                        <tr key={u.id}>
                          <td>{u.run}</td>
                          <td>{u.nombre} {u.apellidos || ''}</td>
                          <td>{u.correo}</td>
                          <td>
                            <span className={`status-badge ${u.tipoUsuario === 'cliente' ? 'draft' : 'published'}`}>
                              {etiquetaRol(u.tipoUsuario)}
                            </span>
                          </td>
                          <td>
                            <div className="action-group">
                              <button
                                type="button"
                                className="table-button edit"
                                onClick={() => setModal({ tipo: 'usuario', item: u })}
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                className="table-button delete"
                                onClick={() => borrarUsuario(u)}
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>
            </section>
          )}
        </main>
      </div>

      {propsModal && (
        <AdminModal
          key={`${modal.tipo}-${modal.item?.id ?? modal.item?.correo ?? 'nuevo'}`}
          {...propsModal}
          onCerrar={() => setModal(null)}
        />
      )}
    </div>
  );
}

export default Admin;