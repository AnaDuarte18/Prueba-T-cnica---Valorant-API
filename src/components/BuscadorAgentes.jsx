import { useState, useRef, useEffect } from 'react';

function BuscadorAgentes({ listaAgentes, onSeleccionarAgente }) {
  const [busqueda, setBusqueda] = useState('');
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
  const buscadorRef = useRef(null);

  const agentesFiltrados = listaAgentes.filter(agente =>
    agente.name.toLowerCase().includes(busqueda.toLowerCase())
  );

  useEffect(() => {
    function manejarClicFuera(evento) {
      if (buscadorRef.current && !buscadorRef.current.contains(evento.target)) {
        setMostrarSugerencias(false);
      }
    }
    document.addEventListener('mousedown', manejarClicFuera);
    return () => document.removeEventListener('mousedown', manejarClicFuera);
  }, []);

  const manejarSeleccion = (agente) => {
    onSeleccionarAgente(agente); 
    setBusqueda('');
    setMostrarSugerencias(false);
  };

  return (
    <div ref={buscadorRef} style={{ position: 'relative', width: '300px', margin: '20px auto' }}>
      <input
        type="text"
        placeholder="Escribe el nombre de un agente"
        value={busqueda}
        onChange={(e) => {
          setBusqueda(e.target.value);
          setMostrarSugerencias(true);
        }}
        onFocus={() => setMostrarSugerencias(true)}
        style={{
          width: '100%',
          padding: '12px',
          borderRadius: '6px',
          border: '1px solid #ff4655',
          backgroundColor: '#222',
          color: '#fff',
          fontSize: '16px',
          outline: 'none'
        }}
      />
      {mostrarSugerencias && busqueda.length > 0 && (
        <ul style={{
          position: 'absolute',
          top: '45px',
          left: 0,
          right: 0,
          backgroundColor: '#1f1f1f',
          border: '1px solid #333',
          borderRadius: '6px',
          maxHeight: '200px',
          overflowY: 'auto',
          listStyle: 'none',
          padding: 0,
          margin: 0,
          zIndex: 10
        }}>
          {agentesFiltrados.length > 0 ? (
            agentesFiltrados.map(agente => (
              <li
                key={agente.id}
                onClick={() => manejarSeleccion(agente)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px',
                  cursor: 'pointer',
                  borderBottom: '1px solid #2a2a2a',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#ff4655'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                <img src={agente.image} alt={agente.name} style={{ width: '30px', height: '30px', borderRadius: '50%' }} />
                <span style={{ color: '#fff' }}>{agente.name}</span>
              </li>
            ))
          ) : (
            <li style={{ padding: '10px', color: '#666', textAlign: 'center' }}>No se encontraron agentes</li>
          )}
        </ul>
      )}
    </div>
  );
}

export default BuscadorAgentes;