import { Router } from 'express';
import {
  submitEnquiry,
  listEnquiries,
  updateEnquiry,
  downloadEnquiryAttachment,
  deleteEnquiry,
} from '../controllers/enquiryController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';
import { enquiryUpload } from '../middleware/uploadMiddleware.js';

const router = Router();

// Public buyer enquiry submission (multipart/form-data or JSON)
router.post('/enquiries', enquiryUpload.single('attachment'), submitEnquiry);

// Protected admin enquiry management & attribution analytics
router.get('/admin/enquiries', authenticateToken, listEnquiries);
router.patch('/admin/enquiries/:id', authenticateToken, updateEnquiry);
router.get('/admin/enquiries/:id/attachment', authenticateToken, downloadEnquiryAttachment);
router.delete('/admin/enquiries/:id', authenticateToken, requireRole('SUPER_ADMIN', 'ADMIN'), deleteEnquiry);

export default router;
