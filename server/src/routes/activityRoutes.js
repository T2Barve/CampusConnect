import { Router } from 'express'
import { createActivity, deleteActivity, listActivities, updateActivity } from '../controllers/activityController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRoles } from '../middleware/roleMiddleware.js'

const router = Router()
router.get('/', listActivities)
router.post('/', authenticate, authorizeRoles('admin'), createActivity)
router.put('/:id', authenticate, authorizeRoles('admin'), updateActivity)
router.delete('/:id', authenticate, authorizeRoles('admin'), deleteActivity)

export default router
