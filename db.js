// Archivo: db.js

require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,        // ¡AGREGADO EL PUERTO!
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    // --- CONFIGURACIÓN SSL REQUERIDA POR TiDB CLOUD ---
    ssl: { 
        rejectUnauthorized: true,
        // En un entorno de producción (como Render), la CA se maneja automáticamente.
        // Si tienes problemas de conexión local, investiga cómo obtener el archivo CA.
        // Pero intentemos sin el archivo CA primero.
    }
    // ----------------------------------------------------
});

async function testConnection() {
    try {
        await pool.getConnection();
        console.log('✅ Conexión a MySQL en la nube (TiDB) exitosa.');
    } catch (error) {
        console.error('❌ Error al conectar a MySQL en la nube:', error.message);
    }
}

testConnection();

module.exports = pool;