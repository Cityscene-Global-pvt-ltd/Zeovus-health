import { Router } from 'express';
import {
  getBootstrap,
  getPageBySlug,
  getCountries,
  getCountryBySlug,
  getProductsCatalog,
  getNewsList,
  getNewsBySlug,
  getFaqs,
  getCaptchaChallenge,
} from '../controllers/publicController.js';

const router = Router();

router.get('/bootstrap', getBootstrap);
router.get('/captcha', getCaptchaChallenge);
router.get('/pages/:slug', getPageBySlug);
router.get('/countries', getCountries);
router.get('/countries/:slug', getCountryBySlug);
router.get('/products', getProductsCatalog);
router.get('/news', getNewsList);
router.get('/news/:slug', getNewsBySlug);
router.get('/faqs', getFaqs);

export default router;
