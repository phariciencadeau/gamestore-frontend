import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1';

// Envía el token JWT en cada petición si hay sesión guardada
axios.interceptors.request.use((config) => {
  try {
    const sesion = JSON.parse(localStorage.getItem('gamestore_sesion') || 'null');
    if (sesion && sesion.token) {
      config.headers.Authorization = `Bearer ${sesion.token}`;
    }
  } catch (e) {}
  return config;
});

class UsuarioService {
  getAll() {
    return axios.get(`${BASE_URL}/usuarios`);
  }

  getById(id) {
    return axios.get(`${BASE_URL}/usuarios/${id}`);
  }

  create(usuario) {
    return axios.post(`${BASE_URL}/usuarios`, usuario);
  }

  update(id, usuario) {
    return axios.put(`${BASE_URL}/usuarios/${id}`, usuario);
  }

  delete(id) {
    return axios.delete(`${BASE_URL}/usuarios/${id}`);
  }

  login(correo, contrasena) {
    return axios.post(`${BASE_URL}/auth/login`, {
      correo,
      contrasena,
    });
  }
  refresh() {
    return axios.post(`${BASE_URL}/auth/refresh`);
  }
  registro(usuario) {
    return axios.post(`${BASE_URL}/auth/registro`, usuario);
  }
}

const usuarioService = new UsuarioService();
export default usuarioService;