import { Router } from 'express'
import { cancelRegistration, createRegistration, listEventRegistrations, listMyRegistrations, listStudents } from '../controllers/registrationController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRoles } from '../middleware/roleMiddleware.js'

const router = Router()
router.use(authenticate)
router.get('/event/:eventId', authorizeRoles('admin'), listEventRegistrations)
router.get('/students', authorizeRoles('admin'), listStudents)
router.post('/', authorizeRoles('student'), createRegistration)
router.get('/my', authorizeRoles('student'), listMyRegistrations)
router.patch('/:id/cancel', authorizeRoles('student'), cancelRegistration)

export default router
