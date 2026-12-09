import { Router } from 'express';
import { productController } from '../controllers/productController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Public
router.get('/', productController.getProducts);
router.post('/:slug/click', productController.trackClick);

// Admin (keep '/admin/all' above any '/:param' GET routes)
router.get('/admin/all', requireAuth, productController.getAllProducts);
router.post('/', requireAuth, productController.createProduct);
router.put('/:id', requireAuth, productController.updateProduct);
router.delete('/:id', requireAuth, productController.deleteProduct);

export default router;
