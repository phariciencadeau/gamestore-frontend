// Productos y blogs del panel admin, guardados en localStorage.
// Los productos de ejemplo son inventados: cuando tu grupo tenga el catálogo real
// (productos-data), reemplaza PRODUCTOS_EJEMPLO por esos datos.

const CLAVE_PRODUCTOS = 'gamestore_admin_productos';
const CLAVE_BLOGS = 'gamestore_admin_blogs';

const PRODUCTOS_EJEMPLO = [
  { id: 'PC001', nombre: 'Cyberpunk 2077', plataforma: 'pc', precio: 29990, stock: 12, stockCritico: 3 },
  { id: 'PS5001', nombre: 'God of War Ragnarök', plataforma: 'ps5', precio: 49990, stock: 2, stockCritico: 3 },
  { id: 'XB001', nombre: 'Halo Infinite', plataforma: 'xbox', precio: 39990, stock: 8, stockCritico: 3 },
  { id: 'NS001', nombre: 'The Legend of Zelda: Tears of the Kingdom', plataforma: 'switch', precio: 59990, stock: 0, stockCritico: 2 },
  { id: 'PS4001', nombre: 'The Last of Us Part II', plataforma: 'ps4', precio: 24990, stock: 5, stockCritico: 3 },
];

const BLOGS_EJEMPLO = [
  { id: 'B-001', titulo: '¿Matar dragones virtuales para comprar comida real?', estado: 'published' },
  { id: 'B-002', titulo: 'World of Warcraft: la primera pandemia real en un mundo virtual', estado: 'published' },
  { id: 'B-003', titulo: 'Space Invaders y la escasez de monedas en Japón', estado: 'published' },
  { id: 'B-004', titulo: 'Drones, simuladores y el futuro del deporte virtual', estado: 'draft' },
];

function leer(clave, ejemplo) {
  try {
    const texto = localStorage.getItem(clave);
    if (texto) {
      const datos = JSON.parse(texto);
      if (Array.isArray(datos)) return datos;
    }
  } catch {
    /* se usa el ejemplo */
  }
  escribir(clave, ejemplo);
  return ejemplo.map((item) => ({ ...item }));
}

function escribir(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    /* se ignora */
  }
}

export function formatearPrecio(precio) {
  return Number(precio) === 0 ? 'Gratis' : `$${Number(precio).toLocaleString('es-CL')}`;
}

// ---------- Productos ----------

export const obtenerProductos = () => leer(CLAVE_PRODUCTOS, PRODUCTOS_EJEMPLO);

// idOriginal = código con el que estaba guardado (null si es nuevo)
export function guardarProducto(producto, idOriginal = null) {
  const lista = obtenerProductos();
  const indice = idOriginal ? lista.findIndex((p) => p.id === idOriginal) : -1;
  if (indice >= 0) lista[indice] = producto;
  else lista.push(producto);
  escribir(CLAVE_PRODUCTOS, lista);
}

export function eliminarProducto(id) {
  escribir(CLAVE_PRODUCTOS, obtenerProductos().filter((p) => p.id !== id));
}

// ---------- Blogs ----------

export const obtenerBlogs = () => leer(CLAVE_BLOGS, BLOGS_EJEMPLO);

export function guardarBlog(blog, idOriginal = null) {
  const lista = obtenerBlogs();
  if (idOriginal) {
    const indice = lista.findIndex((b) => b.id === idOriginal);
    if (indice >= 0) lista[indice] = { ...blog, id: idOriginal };
  } else {
    const mayor = lista.reduce((max, b) => Math.max(max, parseInt(String(b.id).replace(/\D/g, ''), 10) || 0), 0);
    lista.push({ ...blog, id: `B-${String(mayor + 1).padStart(3, '0')}` });
  }
  escribir(CLAVE_BLOGS, lista);
}

export function eliminarBlog(id) {
  escribir(CLAVE_BLOGS, obtenerBlogs().filter((b) => b.id !== id));
}
