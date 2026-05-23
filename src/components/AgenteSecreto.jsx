import { useState, useEffect } from 'react';
import BuscadorAgentes from './BuscadorAgentes';

function ValdleGame({ listaAgentes }) {
  const [intentos, setIntentos] = useState([]);
  const [juegoCompletado, setJuegoCompletado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [rolSecreto, setRolSecreto] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/valdle/state')
      .then(res => res.json())
      .then(data => {
        if (data.secretRole) {
          setRolSecreto(data.secretRole);
        }

        if (data.attempts && data.attempts.length > 0) {
          const intentosCargados = data.attempts.map(idAttempt => 
            listaAgentes.find(a => a.id === idAttempt)
          ).filter(Boolean);
          
          setIntentos(intentosCargados);
        }
        setJuegoCompletado(data.completed);
        setCargando(false);
      })
      .catch(err => {
        console.error("Error cargando el estado de Valdle:", err);
        setCargando(false);
      });
  }, [listaAgentes]);

  const alSeleccionarAgente = async (agenteSeleccionado) => {
    if (juegoCompletado) return;

    if (intentos.some(i => i.id === agenteSeleccionado.id)) {
      alert("Ya intentaste adivinar este agente. ¡Intenta con otro!");
      return;
    }

    const nuevosIntentos = [...intentos, agenteSeleccionado];

    try {
      const response = await fetch('http://localhost:5000/api/valdle/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nuevo_intento_id: agenteSeleccionado.id,
          attempts: nuevosIntentos.map(a => a.id) 
        })
      });

      const data = await response.json();
      if (data.secretRole) {
        setRolSecreto(data.secretRole);
      }

      setIntentos(nuevosIntentos);

      if (data.match || data.completed) {
        setJuegoCompletado(true);
        setTimeout(() => {
          alert("¡Felicidades! Descubriste al agente secreto del día.");
        }, 100);
      }
    } catch (error) {
      console.error("Error al procesar el intento en el servidor:", error);
    }
  };

  if (cargando) return <p style={{ color: '#fff', textAlign: 'center', marginTop: '30px' }}>Cargando...</p>;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '10px', color: '#fff' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2 style={{ fontSize: '28px', color: '#ff4655', letterSpacing: '2px', textTransform: 'uppercase', margin: '0 0 10px 0' }}> VALDLE </h2>
        <p style={{ color: '#888', margin: 0, fontSize: '15px' }}>Adivina el agente secreto del día.</p>
      </div>

      {!juegoCompletado ? (
        <div style={{ marginBottom: '40px' }}>
          <BuscadorAgentes 
            listaAgentes={listaAgentes} 
            onSeleccionarAgente={alSeleccionarAgente} 
          />
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#101f16', border: '1px solid #1ba345', borderRadius: '6px', marginBottom: '40px' }}>
          <h3 style={{ color: '#1ba345', margin: '0 0 5px 0', letterSpacing: '1px' }}>PARTIDA COMPLETADA</h3>
          <p style={{ margin: 0, color: '#a3e2b6', fontSize: '14px' }}>Regresa mañana para descubrir al siguiente agente secreto.</p>
        </div>
      )}

      {intentos.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px', textAlign: 'center' }}>
            <thead>
              <tr style={{ color: '#888', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                <th style={{ padding: '10px' }}>Agente</th>
                <th>Rol / Clase</th>
              </tr>
            </thead>
            <tbody>
              {intentos.map((agente, index) => {
                const coincideElRol = rolSecreto && agente.role && 
                  agente.role.toString().trim().toLowerCase() === rolSecreto.toString().trim().toLowerCase();

                return (
                  <tr key={`intento-${agente.id}-${index}`} style={{ backgroundColor: '#161f2c' }}>

                    <td style={{ padding: '12px', borderRadius: '6px 0 0 6px', display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'center' }}>
                      <img 
                        src={agente.image} 
                        alt={agente.name} 
                        style={{ width: '40px', height: '40px', borderRadius: '4px', backgroundColor: '#0f1722', border: '1px solid #253447' }} 
                      />
                      <span style={{ fontWeight: 'bold', fontSize: '15px' }}>{agente.name}</span>
                    </td>

                    <td style={{ 
                      backgroundColor: coincideElRol ? '#1ba345' : '#7a222a', 
                      transition: 'background-color 0.4s ease',
                      fontWeight: 'bold',
                      fontSize: '14px',
                      borderRadius: '0 6px 6px 0',
                      width: '50%'
                    }}>
                      {agente.role || 'Sin Rol'} 
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ValdleGame;