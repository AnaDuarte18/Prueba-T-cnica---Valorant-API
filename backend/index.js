const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise'); 
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'prueba_tecnica',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});


async function inicializarJuegoDelDia() {
    try {
        const [rows] = await pool.query('SELECT secret_agent_id FROM game_state LIMIT 1');
        
        if (rows.length > 0) {
            return;
        }

        console.log("[Valdle] Seleccionando agente secreto al azar...");

        const [agentes] = await pool.query(`
            SELECT a.id, r.role 
            FROM agent a
            INNER JOIN roles r ON a.role_id = r.id
        `);

        if (agentes.length === 0) {
            console.error("[Valdle] Error: La tabla 'agent' está vacía o no tiene roles vinculados.");
            return;
        }

        const indiceAzar = Math.floor(Math.random() * agentes.length);
        const idAgenteSecreto = agentes[indiceAzar].id;
        const rolAgenteSecreto = agentes[indiceAzar].role; // Aquí ya viaja el texto (ej: "Duelista")

        // Insertamos en la base de datos
        await pool.query(
            'INSERT INTO game_state (secret_agent_id, secret_role, completed, last_completed, attempts) VALUES (?, ?, 0, NULL, ?)',
            [idAgenteSecreto, rolAgenteSecreto, JSON.stringify([])]
        );

        console.log(`[Valdle] ¡Nuevo juego creado! Agente ID: ${idAgenteSecreto} | Rol: ${rolAgenteSecreto}`);

    } catch (error) {
        console.error("[Valdle] Error crítico al inicializar el agente secreto:", error);
    }
}

inicializarJuegoDelDia();

app.get('/api/agentes', async (req, res) => {
    try {
        const query = `
            SELECT a.id, a.name, a.image, r.role, a.description 
            FROM agent a 
            INNER JOIN roles r ON a.role_id = r.id
        `;
        const [results] = await pool.query(query);
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/mapas', async (req, res) => {
    try {
        const [results] = await pool.query('SELECT * FROM map');
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
app.get('/api/team', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                t.id AS team_id,
                m.name AS nombre_mapa,
                m.image AS imagen_mapa,
                g.created_at AS fecha_creacion,
                a.id AS agente_id,
                a.name AS nombre_agente,
                a.image AS imagen_agente,
                r.role AS rol_agente
            FROM team t
            INNER JOIN map m ON t.map_id = m.id
            INNER JOIN \`groups\` g ON t.group_id = g.id
            INNER JOIN agent_group ag ON g.id = ag.group_id
            INNER JOIN agent a ON ag.agent_id = a.id
            INNER JOIN roles r ON a.role_id = r.id
            ORDER BY t.id DESC, a.name ASC;
        `);

        const equiposEstructurados = rows.reduce((acc, row) => {

            let equipo = acc.find(e => e.id === row.team_id);
            
            if (!equipo) {
                equipo = {
                    id: row.team_id,
                    mapa: {
                        name: row.nombre_mapa,
                        image: row.imagen_mapa
                    },
                    fecha: row.fecha_creacion,
                    agentes: []
                };
                acc.push(equipo);
            }
            
            equipo.agentes.push({
                id: row.agente_id,
                name: row.nombre_agente,
                image: row.imagen_agente,
                role: row.rol_agente
            });
            
            return acc;
        }, []);

        res.json(equiposEstructurados);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/team/:id', async (req, res) => {
    const { id } = req.params;
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();


        const [team] = await connection.query('SELECT group_id FROM team WHERE id = ?', [id]);
        if (team.length === 0) {
            return res.status(404).json({ error: "Equipo no encontrado" });
        }
        const groupId = team[0].group_id;

        // 2. Borramos de 'team'
        await connection.query('DELETE FROM team WHERE id = ?', [id]);
        // 3. Borramos de 'agent_group'
        await connection.query('DELETE FROM agent_group WHERE group_id = ?', [groupId]);
        // 4. Borramos de 'groups'
        await connection.query('DELETE FROM \`groups\` WHERE id = ?', [groupId]);

        await connection.commit();
        res.json({ success: true, message: "Equipo eliminado correctamente" });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ error: error.message });
    } finally {
        connection.release();
    }
});

app.get('/api/valdle/state', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                completed, 
                attempts, 
                secret_role,
                TIMESTAMPDIFF(HOUR, last_completed, NOW()) AS horas_pasadas
            FROM game_state 
            LIMIT 1
        `);
        
        if (rows.length === 0) {
            await inicializarJuegoDelDia();
            return res.json({ success: true, completed: false, attempts: [], secretRole: null });
        }

        const juego = rows[0];

        if (juego.completed === 1 && juego.horas_pasadas >= 24) {
            await pool.query('DELETE FROM game_state');
            await inicializarJuegoDelDia();
            return res.json({ success: true, completed: false, attempts: [], secretRole: null });
        }

        const listaIdsIntentos = juego.attempts ? JSON.parse(juego.attempts) : [];

        res.json({
            success: true,
            completed: juego.completed === 1, 
            attempts: listaIdsIntentos,
            secretRole: juego.secret_role
        });

    } catch (error) {
        console.error("Error al obtener estado de Valdle:", error);
        res.status(500).json({ error: "Error en el servidor al cargar Valdle." });
    }
});


app.post('/api/valdle/state', async (req, res) => {
    const { nuevo_intento_id, attempts } = req.body;

    try {
        const [rows] = await pool.query('SELECT secret_agent_id, secret_role, completed FROM game_state LIMIT 1');
        
        if (rows.length === 0) {
            return res.status(400).json({ error: "El juego diario no ha sido inicializado." });
        }

        const juegoActual = rows[0];
        const yaGano = nuevo_intento_id === juegoActual.secret_agent_id;
        const estadoCompletado = juegoActual.completed === 1 || yaGano ? 1 : 0;

        await pool.query(
            'UPDATE game_state SET completed = ?, last_completed = CASE WHEN ? = 1 THEN NOW() ELSE last_completed END, attempts = ?',
            [estadoCompletado, yaGano ? 1 : 0, JSON.stringify(attempts)]
        );

        res.json({
            success: true,
            completed: estadoCompletado === 1,
            match: yaGano,
            secretRole: juegoActual.secret_role 
        });

    } catch (error) {
        console.error("Error al guardar intento de Valdle:", error);
        res.status(500).json({ error: "Error interno al procesar tu jugada." });
    }
});

app.post('/api/team', async (req, res) => {
    const { map_id, agent_ids } = req.body;

    if (!map_id) {
        return res.status(400).json({ error: "Falta seleccionar el mapa táctico." });
    }
    if (!agent_ids || !Array.isArray(agent_ids) || agent_ids.length !== 5) {
        return res.status(400).json({ error: "El equipo debe estar compuesto por exactamente 5 agentes." });
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [groupResult] = await connection.query(
            'INSERT INTO groups (created_at) VALUES (NOW())'
        );
        const nuevoGroupId = groupResult.insertId;

        const valoresAgentGroup = agent_ids.map(agent_id => [nuevoGroupId, agent_id]);
        
        await connection.query(
            'INSERT INTO agent_group (group_id, agent_id) VALUES ?',
            [[...valoresAgentGroup]]
        );

        await connection.query(
            'INSERT INTO team (group_id, map_id) VALUES (?, ?)',
            [nuevoGroupId, map_id]
        );

        await connection.commit();

        res.status(201).json({ 
            success: true, 
            message: "¡equipo registrado con éxito en la base de datos!",
            teamId: nuevoGroupId 
        });

    } catch (error) {
        await connection.rollback();
        
        console.error("Error en la transacción de guardado:", error);
        res.status(500).json({ 
            error: "Fallo interno al guardar el equipo. Se restauró el estado de la BD.", 
            details: error.message 
        });

    } finally {
        connection.release();
    }
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend corriendo en http://localhost:${PORT}`));