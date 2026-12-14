import { Router } from 'express';
import {
  getDashboard,
  listPages,
  getAdminPage,
  updatePage,
  updatePageSection,
  listCountriesAdmin,
  createCountry,
  updateCountry,
  deleteCountry,
  listTherapeuticAreasAdmin,
  createTherapeuticArea,
  updateTherapeuticArea,
  deleteTherapeuticArea,
  listProductsAdmin,
  createProduct,
  updateProduct,
  deleteProduct,
  listNewsAdmin,
  createNews,
  updateNews,
  deleteNews,
  listFaqsAdmin,
  createFaq,
  updateFaq,
  deleteFaq,
  listSettings,
  upsertSettings,
  listMedia,
  uploadMedia,
  deleteMedia,
  listUsers,
  createUser,
} from '../controllers/adminController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';
import { mediaUpload } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(authenticateToken);

router.get('/dashboard', getDashboard);

router.get('/pages', listPages);
router.get('/pages/:id', getAdminPage);
router.patch('/pages/:id', updatePage);
router.patch('/sections/:sectionId', updatePageSection);

router.get('/countries', listCountriesAdmin);
router.post('/countries', createCountry);
router.patch('/countries/:id', updateCountry);
router.delete('/countries/:id', requireRole('SUPER_ADMIN', 'ADMIN'), deleteCountry);

router.get('/therapeutic-areas', listTherapeuticAreasAdmin);
router.post('/therapeutic-areas', createTherapeuticArea);
router.patch('/therapeutic-areas/:id', updateTherapeuticArea);
router.delete('/therapeutic-areas/:id', requireRole('SUPER_ADMIN', 'ADMIN'), deleteTherapeuticArea);

router.get('/products', listProductsAdmin);
router.post('/products', createProduct);
router.patch('/products/:id', updateProduct);
router.delete('/products/:id', requireRole('SUPER_ADMIN', 'ADMIN'), deleteProduct);

router.get('/news', listNewsAdmin);
router.post('/news', createNews);
router.patch('/news/:id', updateNews);
router.delete('/news/:id', requireRole('SUPER_ADMIN', 'ADMIN'), deleteNews);

router.get('/faqs', listFaqsAdmin);
router.post('/faqs', createFaq);
router.patch('/faqs/:id', updateFaq);
router.delete('/faqs/:id', requireRole('SUPER_ADMIN', 'ADMIN'), deleteFaq);

router.get('/settings', listSettings);
router.put('/settings', upsertSettings);

router.get('/media', listMedia);
router.post('/media', mediaUpload.single('file'), uploadMedia);
router.delete('/media/:id', requireRole('SUPER_ADMIN', 'ADMIN'), deleteMedia);

router.get('/users', requireRole('SUPER_ADMIN', 'ADMIN'), listUsers);
router.post('/users', requireRole('SUPER_ADMIN'), createUser);

export default router;
