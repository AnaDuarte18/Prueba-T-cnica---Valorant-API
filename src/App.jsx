import { useEffect, useState } from 'react';
import SeleccionMapa from './components/SeleccionMapa';
import SlotsEquipo from './components/SlotsEquipo';
import BuscadorAgentes from './components/BuscadorAgentes';
import DevolverEquipo from './components/DevolverEquipo';
import ValdleGame from './components/AgenteSecreto';

const App = () => {
  const [oneIsVisible, setOneIsVisible] = useState(false);
  const [twoIsVisible, setTwoIsVisible] = useState(false);
  const [mapas, setMapas] = useState([]);
  const [equipos, setEquipos] = useState([])
  const [agentes, setAgentes] = useState([]);
  const [intentos, setIntentos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mapaSeleccionado, setMapaSeleccionado] = useState(null);
  const [equipo, setEquipo] = useState([]);

  useEffect(() => {
    Promise.all([
      fetch('http://localhost:5000/api/agentes'),
      fetch('http://localhost:5000/api/mapas'),
      fetch('http://localhost:5000/api/team'),
    ])
      .then(([resAgentes, resMapas,resEquipos]) => Promise.all([resAgentes.json(), resMapas.json(), resEquipos.json()]))
      .then(([dataAgentes, dataMapas, dataEquipos]) => {
        setAgentes(dataAgentes);
        setMapas(dataMapas);
        setEquipos(dataEquipos)
        setCargando(false);
      })
      .catch(err => console.error("Error conectando con la BD:", err));
  }, []);

  const teamVisibility = () => {
    setOneIsVisible(!oneIsVisible);
    setTwoIsVisible(false);
  };

  const guessVisibility = () => {
    setTwoIsVisible(!twoIsVisible);
    setOneIsVisible(false);
  };

  const agregarAlEquipo = (agente) => {
    if (equipo.length >= 5) {
      alert("Tu equipo ya está lleno. Quita un agente para meter otro.");
      return;
    }
    if (equipo.some(item => item.id === agente.id)) {
      alert("Este agente ya forma parte de tu equipo.");
      return;
    }
    setEquipo([...equipo, agente]);
  };

  const quitarDelEquipo = (idAgente) => {
    setEquipo(equipo.filter(item => item.id !== idAgente));
  };
  

  const guardarComposicion = () => {
    if (!mapaSeleccionado) return alert("Por favor, selecciona un mapa primero.");
    if (equipo.length !== 5) return alert("Debes completar los 5 slots antes de guardar.");

    const payload = {
      map_id: mapaSeleccionado.id,
      agent_ids: equipo.map(a => a.id)
    };

    fetch('http://localhost:5000/api/team', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => {
        if (!res.ok) throw new Error("Fallo en la inserción del servidor");
        return res.json();
      })
      .then(data => {
        alert("¡guardado con éxito en MySQL!");
        setEquipo([]);
        setMapaSeleccionado(null);

        fetch('http://localhost:5000/api/team')
          .then(res => res.json())
          .then(teamList => setEquipos(teamList))
          .catch(err => console.error('No se pudo actualizar la lista de equipos:', err));
      })
      .catch(err => {
        console.error(err);
        alert("Error al guardar equipo. Asegúrate de que el backend esté encendido.");
      });
  };

  if (cargando) return <p style={{ color: '#fff', textAlign: 'center', marginTop: '50px' }}>Cargando juego...</p>;
  const eliminarEquipo = (id) => {
    fetch(`http://localhost:5000/api/team/${id}`, { method: 'DELETE' })
      .then(res => {
        if (!res.ok) throw new Error('Error al eliminar equipo');
        setEquipos(equipos.filter(e => e.id !== id));
        alert('Equipo eliminado');
      })
      .catch(err => {
        console.error(err);
        alert('Error al eliminar equipo en el servidor.');
      });
  };

  return (
    <div className='body' style={{ backgroundColor: '#0f1722', minHeight: '100vh', color: '#fff', fontFamily: 'sans-serif' }}>
      
      <div id="toggle-container" style={{ display: 'flex', justifyContent: 'center', gap: '15px', padding: '20px' }}>
        <button onClick={teamVisibility} style={{ padding: '10px 20px', cursor: 'pointer', backgroundColor: oneIsVisible ? '#ff4655' : '#222', color: '#fff', border: 'none', borderRadius: '4px' }}>
          Formá tu equipo
        </button>
        <button onClick={guessVisibility} style={{ padding: '10px 20px', cursor: 'pointer', backgroundColor: twoIsVisible ? '#ff4655' : '#222', color: '#fff', border: 'none', borderRadius: '4px' }}>
          Valdle
        </button>
      </div>
        
      <div className="body-team-game">
        {oneIsVisible && (
          <div className='team-game' style={{ padding: '20px 20px 40px 20px' }}>
            
            <div className='select-map'>
              <SeleccionMapa 
                listaMapas={mapas} 
                onMapaSeleccionado={(mapa) => setMapaSeleccionado(mapa)}
              />
            </div>

            <div className='selected-map' style={{ textAlign: 'center', margin: '20px auto', maxWidth: '400px', padding: '12px', backgroundColor: '#172535', borderRadius: '8px', border: '1px solid #223448' }}>
              <p style={{ margin: 0, fontSize: '16px' }}>
                  Mapa: <strong style={{ color: '#ff4655', textTransform: 'uppercase' }}>
                  {mapaSeleccionado ? mapaSeleccionado.name : 'Ninguno - Seleccioná un mapa arriba'}
                </strong>
              </p>
            </div>

            <div className='chosen-agents'>
              <SlotsEquipo equipo={equipo} onQuitarAgente={quitarDelEquipo} />
              
              {equipo.length < 5 ? (
                <BuscadorAgentes listaAgentes={agentes} onSeleccionarAgente={agregarAlEquipo} />
              ) : (
                <div style={{ textAlign: 'center', margin: '30px' }}>
                  <button 
                    onClick={guardarComposicion}
                    style={{
                      backgroundColor: '#ff4655',
                      color: '#fff',
                      border: 'none',
                      padding: '14px 40px',
                      fontSize: '16px',
                      fontWeight: 'bold',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      boxShadow: '0 0 20px rgba(255, 70, 85, 0.5)',
                      transition: 'transform 0.1s'
                    }}
                  >
                    Confirmar y Guardar
                  </button>
                </div>
              )}
                <div className="body-historial-game">
                  <DevolverEquipo listaEquipos={equipos} onEliminarEquipo={eliminarEquipo} />
                </div>
            </div>
          </div>
        )}
      </div>
      <div className="body-guess-game">
        {twoIsVisible && (
          <div className='guess-game' style={{ padding: '40px', textAlign: 'center' }}>
              <ValdleGame listaAgentes={agentes} />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;