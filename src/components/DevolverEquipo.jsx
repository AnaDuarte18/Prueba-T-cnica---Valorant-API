import { useState } from 'react';

function DevolverEquipo({ listaEquipos, onEliminarEquipo }) {
  const [equipoElegidoId, setEquipoElegidoId] = useState(null);

  return (
    <div style={{ margin: '30px auto', maxWidth: '1000px', padding: '0 20px' }}>
      <h2 style={{ color: '#fff', marginBottom: '5px', fontFamily: 'sans-serif' }}>Equipos Guardados</h2>
      <p style={{ color: '#888', marginBottom: '25px' }}>Visualiza tus equipos o eliminalos.</p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '25px'
      }}>
        {listaEquipos.map((team) => {
          const estaSeleccionado = equipoElegidoId === team.id;

          return (
            <div
              key={team.id}
              style={{
                background: '#1f2326',
                borderRadius: '12px',
                overflow: 'hidden',
                cursor: 'pointer',
                    border: estaSeleccionado ? '3px solid #ff4655' : '2px solid #2f353a',
                    boxShadow: 'none',
                    transform: 'scale(1)',
                transition: 'all 0.25s ease-in-out',
                position: 'relative'
              }}
            >
              <div style={{ position: 'relative', height: '120px' }}>
                <img
                  src={team.mapa.image}
                  alt={team.mapa.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(31,35,38,1) 0%, rgba(0,0,0,0.2) 100%)',
                }} />
                <div style={{
                  position: 'absolute',
                  bottom: '10px',
                  left: '15px',
                  color: '#fff',
                  fontWeight: 'bold',
                  fontSize: '22px',
                  textTransform: 'uppercase',
                  fontFamily: 'sans-serif'
                }}>
                  {team.mapa.name}
                </div>
              </div>

              <div style={{ padding: '15px' }}>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'space-between', marginBottom: '15px' }}>
                  {team.agentes.map((agente) => (
                    <div key={agente.id} style={{ position: 'relative', textAlign: 'center' }} title={`${agente.name} (${agente.role})`}>
                      <img
                        src={agente.image}
                        alt={agente.name}
                        style={{
                          width: '42px',
                          height: '42px',
                          borderRadius: '50%',
                          border: '2px solid #ff4655',
                          background: '#111',
                          objectFit: 'cover'
                        }}
                      />
                    </div>
                  ))}
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation(); 
                    if(confirm("¿Seguro que quieres eliminar este equipo?")) {
                      onEliminarEquipo(team.id);
                    }
                  }}
                  style={{
                    width: '100%',
                    padding: '8px',
                    background: 'transparent',
                    border: '1px solid #ff4655',
                    color: '#ff4655',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => { e.target.style.background = '#ff4655'; e.target.style.color = '#fff'; }}
                  onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#ff4655'; }}
                >
                  Eliminar Equipo
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DevolverEquipo;