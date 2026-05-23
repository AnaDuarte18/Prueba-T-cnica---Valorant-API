import { useState } from 'react';

function SeleccionMapa({ listaMapas, onMapaSeleccionado }) {
  const [mapaElegidoId, setMapaElegidoId] = useState(null);

  const handleClick = (mapa) => {
    setMapaElegidoId(mapa.id);
    onMapaSeleccionado(mapa); 
  };

  return (
    <div style={{ margin: '30px auto', maxWidth: '1000px' }}>
      <h2 style={{ color: '#fff', marginBottom: '10px' }}>Selecciona el Mapa</h2>
      <p style={{ color: '#888', marginBottom: '20px' }}>Haz clic en la imagen del mapa.</p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: '20px'
      }}>
        {listaMapas.map((mapa) => {
          const estaSeleccionado = mapaElegidoId === mapa.id;

          return (
            <div
              key={mapa.id}
              onClick={() => handleClick(mapa)}
              style={{
                position: 'relative',
                height: '140px',
                borderRadius: '10px',
                overflow: 'hidden',
                cursor: 'pointer',
                border: estaSeleccionado ? '3px solid #ff4655' : '2px solid #222',
                boxShadow: estaSeleccionado ? '0 0 15px rgba(255, 70, 85, 0.6)' : 'none',
                transform: estaSeleccionado ? 'scale(1.03)' : 'scale(1)',
                transition: 'all 0.25s ease-in-out',
              }}
            >
              <img
                src={mapa.image}
                alt={mapa.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: estaSeleccionado ? 'brightness(1)' : 'brightness(0.4) grayscale(20%)',
                  transition: 'filter 0.2s ease'
                }}
              />

              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 50%)',
                pointerEvents: 'none'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '12px',
                left: '15px',
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '20px',
                letterSpacing: '1px',
                textTransform: 'uppercase'
              }}>
                {mapa.name}
              </div>

              {estaSeleccionado && (
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  backgroundColor: '#ff4655',
                  color: '#fff',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  ✓
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SeleccionMapa;