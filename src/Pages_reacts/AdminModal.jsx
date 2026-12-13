import { useEffect, useState } from 'react';

// Ventana modal reutilizable para crear/editar productos, blogs y usuarios.
//
// campos: [{ name, label, tipo?, opciones?, completo?, ayuda?, maxLength?, placeholder?, reinicia? }]
//   - opciones: arreglo [{value,label}] o función (valores) => arreglo  -> dibuja un <select>
//   - reinicia: nombre de otro campo que se vacía cuando este cambia (región -> comuna)
// validar(valores) devuelve { campo: "mensaje de error" } (vacío = sin error)
function AdminModal({ titulo, campos, valoresIniciales, validar, onGuardar, onCerrar }) {
  const [valores, setValores] = useState(valoresIniciales);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false); // CAMBIO 1

  // Escape cierra la ventana
  useEffect(() => {
    const alPresionar = (e) => {
      if (e.key === 'Escape') onCerrar();
    };
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [onCerrar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nuevos = { ...valores, [name]: value };
    const cambios = {};

    const campo = campos.find((c) => c.name === name);
    if (campo?.reinicia) {
      nuevos[campo.reinicia] = '';
      cambios[campo.reinicia] = '';
    }

    setValores(nuevos);
    cambios[name] = validar(nuevos)[name] || '';
    setErrores((prev) => ({ ...prev, ...cambios }));
  };

  // CAMBIO 2: async, espera a que onGuardar termine (puede llamar al backend)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (guardando) return;

    const todos = validar(valores);
    setErrores(todos);
    if (Object.values(todos).some(Boolean)) return;

    setGuardando(true);
    try {
      await onGuardar(valores);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-backdrop" onClick={onCerrar} />
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="modal-title">{titulo}</h3>
          <button type="button" className="modal-close" onClick={onCerrar} aria-label="Cerrar">
            ×
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            {campos.map((c, i) => {
              const opciones = typeof c.opciones === 'function' ? c.opciones(valores) : c.opciones;
              const id = `campo-${c.name}`;
              return (
                <div key={c.name} className={`form-field ${c.completo ? 'full' : ''}`}>
                  <label htmlFor={id}>{c.label}</label>

                  {opciones ? (
                    <select id={id} name={c.name} value={valores[c.name]} onChange={handleChange}>
                      <option value="">-- Seleccione --</option>
                      {opciones.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={id}
                      name={c.name}
                      type={c.tipo || 'text'}
                      min={c.tipo === 'number' ? '0' : undefined}
                      maxLength={c.maxLength}
                      placeholder={c.placeholder}
                      value={valores[c.name]}
                      onChange={handleChange}
                      autoFocus={i === 0}
                    />
                  )}

                  {c.ayuda && <small className="form-ayuda">{c.ayuda}</small>}
                  {errores[c.name] && <span className="form-error">{errores[c.name]}</span>}
                </div>
              );
            })}
          </div>

          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={onCerrar}>Cancelar</button>
            {/* CAMBIO 3: se desactiva mientras se guarda */}
            <button type="submit" className="primary-btn" disabled={guardando}>
              {guardando ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminModal;