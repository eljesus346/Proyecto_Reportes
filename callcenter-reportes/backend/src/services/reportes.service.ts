import pool from '../database/mysql'

export const reporteCallCenter = async () => {
  const [rows] = await pool.query(`
    SELECT 
      COUNT(*) AS llamadas_totales,
      SUM(CASE WHEN status = 'ANSWERED' THEN 1 ELSE 0 END) AS respondidas,
      SUM(CASE WHEN status = 'ABANDONED' THEN 1 ELSE 0 END) AS abandonadas
    FROM calls
  `)

  return rows
}

export const reporteAgentes = async () => {
  const [rows] = await pool.query(`
    SELECT 
      agent_name,
      SEC_TO_TIME(SUM(login_time)) AS tiempo_logueado,
      SEC_TO_TIME(SUM(active_time)) AS tiempo_activo
    FROM agent_stats
    GROUP BY agent_name
  `)

  return rows
}
