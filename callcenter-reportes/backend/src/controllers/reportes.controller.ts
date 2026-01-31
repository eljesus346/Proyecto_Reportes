import { Request, Response } from 'express'
import * as reportesService from '../services/reportes.service'

export const getReporteCallCenter = async (_req: Request, res: Response) => {
  try {
    const data = await reportesService.reporteCallCenter()
    res.json(data)
  } catch (error) {
    res.status(500).json({ message: 'Error generando reporte call center' })
  }
}

export const getReporteAgentes = async (_req: Request, res: Response) => {
  try {
    const data = await reportesService.reporteAgentes()
    res.json(data)
  } catch (error) {
    res.status(500).json({ message: 'Error generando reporte agentes' })
  }
}
