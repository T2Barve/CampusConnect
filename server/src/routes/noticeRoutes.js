import { Router } from 'express'
import { createNotice, deleteNotice, listNotices, updateNotice } from '../controllers/noticeController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRoles } from '../middleware/roleMiddleware.js'

const router = Router()
router.get('/', listNotices)
router.post('/', authenticate, authorizeRoles('admin'), createNotice)
router.put('/:id', authenticate, authorizeRoles('admin'), updateNotice)
router.delete('/:id', authenticate, authorizeRoles('admin'), deleteNotice)

export default router
