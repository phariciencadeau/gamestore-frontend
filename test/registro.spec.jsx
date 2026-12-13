import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Registro from '../src/Pages_reacts/registro';
import UsuarioService from '../src/services/UsuarioService';

function renderRegistro() {
  return render(
    <MemoryRouter>
      <Registro />
    </MemoryRouter>
  );
}

function escribir(etiqueta, valor) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

// Toma la primera región y la primera comuna que existan en utils/regiones.js
function elegirRegionYComuna() {
  const region = screen.getByLabelText('Región');
  fireEvent.change(region, { target: { value: region.options[1].value } });
  const comuna = screen.getByLabelText('Comuna');
  fireEvent.change(comuna, { target: { value: comuna.options[1].value } });
}

function completarFormularioValido() {
  escribir('RUN (sin puntos ni guion)', '155001046');
  escribir('Nombre completo', 'Pharicien');
  escribir('Apellidos', 'Cadeau Soto');
  escribir('Correo', 'pharicien@gmail.com');
  escribir('Contraseña', '1234');
  escribir('Confirmar contraseña', '1234');
  elegirRegionYComuna();
  escribir('Dirección', 'Av. Siempre Viva 742');
}

function enviar() {
  fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
}

describe('Registro (registro.jsx)', () => {
  afterEach(() => cleanup());

  it('muestra todos los campos del formulario', () => {
    renderRegistro();
    [
      'RUN (sin puntos ni guion)',
      'Nombre completo',
      'Apellidos',
      'Correo',
      'Contraseña',
      'Confirmar contraseña',
      'Región',
      'Comuna',
      'Dirección',
    ].forEach((etiqueta) => expect(screen.getByLabelText(etiqueta)).toBeTruthy());
    expect(screen.getByRole('button', { name: 'Registrar' })).toBeTruthy();
  });

  it('muestra los errores de campos obligatorios y NO llama al backend', () => {
    const registro = spyOn(UsuarioService, 'registro');
    renderRegistro();
    enviar();

    expect(screen.getByText('El RUN es obligatorio.')).toBeTruthy();
    expect(screen.getByText('Selecciona una región.')).toBeTruthy();
    expect(screen.getByText('Selecciona una comuna.')).toBeTruthy();
    expect(registro).not.toHaveBeenCalled();
  });

  it('rechaza un RUN con dígito verificador incorrecto', () => {
    renderRegistro();
    escribir('RUN (sin puntos ni guion)', '199999999');
    expect(screen.getByText(/RUN inválido/)).toBeTruthy();
  });

  it('acepta un RUN con dígito verificador correcto', () => {
    renderRegistro();
    escribir('RUN (sin puntos ni guion)', '155001046');
    expect(screen.queryByText(/RUN inválido/)).toBeNull();
  });

  it('rechaza un correo con dominio no permitido', () => {
    renderRegistro();
    escribir('Correo', 'pedro@hotmail.com');
    expect(screen.getByText('Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.')).toBeTruthy();
  });

  it('avisa si la contraseña tiene menos de 4 caracteres', () => {
    renderRegistro();
    escribir('Contraseña', 'abc');
    expect(screen.getByText('Entre 4 y 10 caracteres.')).toBeTruthy();
  });

  it('avisa si las contraseñas no coinciden', () => {
    renderRegistro();
    escribir('Contraseña', '1234');
    escribir('Confirmar contraseña', '9999');
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeTruthy();
  });

  it('la comuna depende de la región (select en cascada)', () => {
    renderRegistro();
    const comuna = screen.getByLabelText('Comuna');
    expect(comuna.options.length).toBe(1); // solo "-- Seleccione la comuna --"

    const region = screen.getByLabelText('Región');
    fireEvent.change(region, { target: { value: region.options[1].value } });
    expect(screen.getByLabelText('Comuna').options.length).toBeGreaterThan(1);
  });

  it('registra al usuario y muestra el mensaje de éxito', async () => {
    const registro = spyOn(UsuarioService, 'registro').and.returnValue(Promise.resolve({ data: {} }));
    renderRegistro();
    completarFormularioValido();
    enviar();

    expect(await screen.findByText(/Cuenta creada correctamente/)).toBeTruthy();
    expect(registro).toHaveBeenCalledTimes(1);
    const enviado = registro.calls.mostRecent().args[0];
    expect(enviado.run).toBe('155001046');
    expect(enviado.correo).toBe('pharicien@gmail.com');
    expect(enviado.contrasena).toBe('1234');
  });

  it('muestra el error del backend cuando el correo ya existe (409)', async () => {
    spyOn(UsuarioService, 'registro').and.returnValue(
      Promise.reject({ response: { status: 409, data: { message: 'Ya existe una cuenta con este correo.' } } })
    );
    renderRegistro();
    completarFormularioValido();
    enviar();

    expect(await screen.findByText('Ya existe una cuenta con este correo.')).toBeTruthy();
  });

  it('muestra "No se pudo conectar con el servidor." si el backend no responde', async () => {
    spyOn(UsuarioService, 'registro').and.returnValue(Promise.reject(new Error('Network Error')));
    renderRegistro();
    completarFormularioValido();
    enviar();

    expect(await screen.findByText('No se pudo conectar con el servidor.')).toBeTruthy();
  });
});