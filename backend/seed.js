const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'prueba_tecnica'
});


async function importarMapas() {
    try {
        console.log('Solicitando mapas a Valorant API...');
        const respuesta = await fetch('https://valorant-api.com/v1/maps?language=es-MX');
        const resultado = await respuesta.json();
        const mapas = resultado.data;

        for (let mapa of mapas) {
            if (!mapa.coordinates) continue; 

            await pool.query(
                'INSERT IGNORE INTO map (name, image) VALUES (?, ?)',
                [mapa.displayName, mapa.splash]
            );
        }
        console.log('¡Mapas importados/actualizados con éxito!');
    } catch (error) {
        console.error('Error al importar mapas:', error);
    }
}

async function importarAgentes() {
    try {
        console.log('Solicitando agentes a Valorant API...');
        const respuesta = await fetch('https://valorant-api.com/v1/agents?language=es-MX&isPlayableCharacter=true');
        const resultado = await respuesta.json();
        const agentes = resultado.data;

        for (let agente of agentes) {
            let rolId;
            if (agente.role) {
                await pool.query(
                    'INSERT IGNORE INTO roles (role, image) VALUES (?, ?)',
                    [agente.role.displayName, agente.role.displayIcon]
                );
                
                const [rolRows] = await pool.query('SELECT id FROM roles WHERE role = ?', [agente.role.displayName]);
                rolId = rolRows[0].id;
            }
            await pool.query(
                'INSERT IGNORE INTO agent (name, image, role_id, description) VALUES (?, ?, ?, ?)',
                [
                    agente.displayName, 
                    agente.displayIcon,
                    rolId, 
                    agente.description
                ]
            );
        }
        console.log('¡Agentes y roles importados con éxito!');
    } catch (error) {
        console.error('Error al importar agentes:', error);
    }
}

async function inicializarBaseDeDatos() {
    await importarMapas();
    await importarAgentes();
    process.exit();
}

inicializarBaseDeDatos();

