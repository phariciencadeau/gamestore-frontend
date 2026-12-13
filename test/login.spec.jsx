import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Login from '../src/Pages_reacts/login';
import UsuarioService from '../src/services/UsuarioService';

// Renderiza el login con rutas falsas para poder comprobar a dónde redirige
function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<div>PANEL ADMIN</div>} />
        <Route path="/" element={<div>PAGINA INICIO</div>} />
        <Route path="/register" element={<div>PAGINA REGISTRO</div>} />
      </Routes>
    </MemoryRouter>
  );
}

function escribir(etiqueta, valor) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

function enviar() {
  fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
}

describe('Login (login.jsx)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('muestra los campos de correo y contraseña y el botón', () => {
    renderLogin();
    expect(screen.getByLabelText('Correo')).toBeTruthy();
    expect(screen.getByLabelText('Contraseña')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeTruthy();
  });

  it('muestra errores y NO llama al backend si el formulario está vacío', () => {
    const login = spyOn(UsuarioService, 'login');
    renderLogin();
    enviar();

    expect(screen.getByText('El correo es obligatorio.')).toBeTruthy();
    expect(screen.getByText('La contraseña es obligatoria.')).toBeTruthy();
    expect(login).not.toHaveBeenCalled();
  });

  it('valida el dominio del correo en tiempo real', () => {
    renderLogin();
    escribir('Correo', 'pedro@hotmail.com');
    expect(screen.getByText('Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.')).toBeTruthy();
  });

  it('valida el largo de la contraseña (4 a 10)', () => {
    renderLogin();
    escribir('Contraseña', 'abc');
    expect(screen.getByText('Debe tener entre 4 y 10 caracteres.')).toBeTruthy();
  });

  it('un administrador inicia sesión, se guarda el token y va al panel', async () => {
    const login = spyOn(UsuarioService, 'login').and.returnValue(
      Promise.resolve({
        data: { token: 'token-falso', id: 1, nombre: 'Admin', correo: 'admin@duoc.cl', tipoUsuario: 'administrador' },
      })
    );
    renderLogin();
    escribir('Correo', 'admin@duoc.cl');
    escribir('Contraseña', 'admin123');
    enviar();

    expect(await screen.findByText(/Bienvenido, Admin/)).toBeTruthy();
    expect(login).toHaveBeenCalledWith('admin@duoc.cl', 'admin123');

    const sesion = JSON.parse(localStorage.getItem('gamestore_sesion'));
    expect(sesion.token).toBe('token-falso');
    expect(sesion.tipoUsuario).toBe('administrador');

    // La redirección ocurre a los 900 ms
    await waitFor(() => expect(screen.getByText('PANEL ADMIN')).toBeTruthy(), { timeout: 3000 });
  });

  it('un cliente inicia sesión y va a la página de inicio, no al panel', async () => {
    spyOn(UsuarioService, 'login').and.returnValue(
      Promise.resolve({
        data: { token: 'tk', id: 4, nombre: 'María', correo: 'maria@gmail.com', tipoUsuario: 'cliente' },
      })
    );
    renderLogin();
    escribir('Correo', 'maria@gmail.com');
    escribir('Contraseña', '1234');
    enviar();

    await waitFor(() => expect(screen.getByText('PAGINA INICIO')).toBeTruthy(), { timeout: 3000 });
    expect(screen.queryByText('PANEL ADMIN')).toBeNull();
  });

  it('muestra "Correo o contraseña incorrectos." cuando el backend responde 401', async () => {
    spyOn(UsuarioService, 'login').and.returnValue(Promise.reject({ response: { status: 401 } }));
    renderLogin();
    escribir('Correo', 'admin@duoc.cl');
    escribir('Contraseña', 'mala');
    enviar();

    expect(await screen.findByText('Correo o contraseña incorrectos.')).toBeTruthy();
    expect(localStorage.getItem('gamestore_sesion')).toBeNull();
  });

  it('muestra "No se pudo conectar con el servidor." si el backend no responde', async () => {
    spyOn(UsuarioService, 'login').and.returnValue(Promise.reject(new Error('Network Error')));
    renderLogin();
    escribir('Correo', 'admin@duoc.cl');
    escribir('Contraseña', 'admin123');
    enviar();

    expect(await screen.findByText('No se pudo conectar con el servidor.')).toBeTruthy();
  });
});