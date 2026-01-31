import express from 'express'
import { pool } from './database/mysql'

const app = express()
app.use(express.json())

// 🔍 Endpoint de prueba MySQL
app.get('/api/test-db', async (req, res) => {
  try {
    const [rows] = await pool.query('SHOW TABLES')
    res.json({ ok: true, tables: rows })
  } catch (error) {
    console.error(error)
    res.status(500).json({ ok: false, message: 'Error consultando la base de datos' })
  }
})

// 📞 Llamadas en cola (ejemplo)
app.get('/api/queue-calls', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT *
      FROM queue_call_entry
      LIMIT 20
    `)
    res.json({ ok: true, data: rows })
  } catch (error) {
    console.error(error)
    res.status(500).json({ ok: false, message: 'Error consultando llamadas en cola' })
  }
})

// 📊 Reporte completo por cola (adaptado a tu base real)
app.get('/api/reporte-cola', async (req, res) => {
  try {
    const { cola, inicio, fin } = req.query

    if (!cola || !inicio || !fin) {
      return res.status(400).json({
        ok: false,
        message: 'Faltan parámetros: cola, inicio, fin'
      })
    }

    const [rows] = await pool.query(`
      SELECT
        q.queue AS cola,
        COUNT(*) AS llamadas_totales,

        SUM(c.status = 'terminada') AS respondidas,
        ROUND(SUM(c.status = 'terminada') / COUNT(*) * 100, 2) AS pct_respondidas,

        SUM(c.status = 'abandonada') AS abandonadas,
        ROUND(SUM(c.status = 'abandonada') / COUNT(*) * 100, 2) AS pct_abandonadas,

        -- Hora pico
        (
          SELECT CONCAT(
            LPAD(HOUR(c2.datetime_entry_queue),2,'0'),
            '-',
            LPAD(HOUR(c2.datetime_entry_queue)+1,2,'0'),
            ' hrs'
          )
          FROM calls c2
          WHERE c2.id_queue_call_entry = q.id
            AND c2.datetime_entry_queue >= ?
            AND c2.datetime_entry_queue < ?
          GROUP BY HOUR(c2.datetime_entry_queue)
          ORDER BY COUNT(*) DESC
          LIMIT 1
        ) AS hora_pico,

        -- Hora menos pico
        (
          SELECT CONCAT(
            LPAD(HOUR(c2.datetime_entry_queue),2,'0'),
            '-',
            LPAD(HOUR(c2.datetime_entry_queue)+1,2,'0'),
            ' hrs'
          )
          FROM calls c2
          WHERE c2.id_queue_call_entry = q.id
            AND c2.datetime_entry_queue >= ?
            AND c2.datetime_entry_queue < ?
          GROUP BY HOUR(c2.datetime_entry_queue)
          ORDER BY COUNT(*) ASC
          LIMIT 1
        ) AS hora_menos_pico,

        SEC_TO_TIME(AVG(c.duration_wait)) AS promedio_espera,
        SEC_TO_TIME(MAX(c.duration_wait)) AS espera_mas_larga,

        SEC_TO_TIME(AVG(c.duration)) AS promedio_duracion_llamada,
        SEC_TO_TIME(MAX(c.duration)) AS duracion_mas_larga

      FROM calls c
      JOIN queue_call_entry q ON c.id_queue_call_entry = q.id
      WHERE q.queue = ?
        AND c.datetime_entry_queue >= ?
        AND c.datetime_entry_queue < ?
    `, [
      inicio, fin,  // hora_pico params
      inicio, fin,  // hora_menos_pico params
      cola, inicio, fin // filtro principal
    ])

    res.json({ ok: true, data: rows })
  } catch (error) {
    console.error(error)
    res.status(500).json({ ok: false, message: 'Error ejecutando reporte' })
  }
})

export default app
