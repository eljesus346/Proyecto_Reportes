import { Router } from 'express'
import { getReporteCallCenter, getReporteAgentes } from '../controllers/reportes.controller'

const router = Router()

router.get('/callcenter', getReporteCallCenter)
router.get('/agentes', getReporteAgentes)

export default router
