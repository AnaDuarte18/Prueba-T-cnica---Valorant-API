function SlotsEquipo({ equipo, onQuitarAgente }) {

  const TOTAL_SLOTS = 5;
  const slots = Array.from({ length: TOTAL_SLOTS }, (_, index) => equipo[index] || null);

  return (
    <div style={{ margin: '40px auto', maxWidth: '800px', textAlign: 'center' }}>
      <h3 style={{ marginBottom: '20px', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
        Composición de tu Equipo ({equipo.length} / {TOTAL_SLOTS})
      </h3>

      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '15px',
        flexWrap: 'wrap'
      }}>
        {slots.map((agente, index) => {
          if (agente) {
            return (
              <div
                key={agente.id}
                style={{
                  width: '120px',
                  backgroundColor: '#1f2937',
                  border: '2px solid #ff4655',
                  borderRadius: '8px',
                  padding: '12px 8px',
                  position: 'relative',
                  textAlign: 'center',
                  boxShadow: '0 4px 10px rgba(255, 70, 85, 0.2)',
                  animation: 'fadeIn 0.3s ease-in-out'
                }}
              >
                <button
                  onClick={() => onQuitarAgente(agente.id)}
                  style={{
                    position: 'absolute',
                    top: '-5px',
                    right: '-5px',
                    backgroundColor: '#ff4655',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '50%',
                    width: '20px',
                    height: '20px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title="Quitar del equipo"
                >
                  ✕
                </button>
                <img
                  src={agente.image}
                  alt={agente.name}
                  style={{ width: '65px', height: '65px', borderRadius: '50%', border: '1px solid #333', backgroundColor: '#111' }}
                />
                <div style={{ fontWeight: 'bold', marginTop: '10px', fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {agente.name}
                </div>
                <div style={{ color: '#ff4655', fontSize: '11px', fontWeight: 'bold', marginTop: '2px' }}>
                  {agente.role}
                </div>
              </div>
            );
          }
          return (
            <div
              key={`vacido-${index}`}
              style={{
                width: '120px',
                height: '140px',
                border: '2px dashed #374151',
                backgroundColor: 'rgba(31, 41, 55, 0.2)',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4b5563',
                transition: 'all 0.2s ease'
              }}
            >
              <span style={{ fontSize: '24px', fontWeight: '300' }}>?</span>
              <span style={{ fontSize: '11px', marginTop: '5px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Slot {index + 1}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SlotsEquipo;