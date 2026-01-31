import mysql from 'mysql2/promise'
import 'dotenv/config'

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),
  waitForConnections: true,
  connectionLimit: 10
})

// Test de conexión
;(async () => {
  try {
    const connection = await pool.getConnection()
    console.log('✅ MySQL conectado correctamente')
    connection.release()
  } catch (error) {
    console.error('❌ Error conectando a MySQL:', error)
  }
})()
