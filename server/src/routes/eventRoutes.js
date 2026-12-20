import { Router } from 'express'
import { createEvent, deleteEvent, getEvent, listEvents, updateEvent } from '../controllers/eventController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRoles } from '../middleware/roleMiddleware.js'

const router = Router()
router.get('/', listEvents)
router.get('/:id', getEvent)
router.post('/', authenticate, authorizeRoles('admin'), createEvent)
router.put('/:id', authenticate, authorizeRoles('admin'), updateEvent)
router.delete('/:id', authenticate, authorizeRoles('admin'), deleteEvent)

export default router
