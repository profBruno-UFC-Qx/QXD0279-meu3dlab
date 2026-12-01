import { Router } from 'express'
import type { PrintersController } from './printers.controller.ts'

export function createPrintersRouter(controller: PrintersController): Router {
  const router = Router()

  router.get('/printers', controller.list)
  router.get('/printers/:id', controller.getById)

  return router
}
