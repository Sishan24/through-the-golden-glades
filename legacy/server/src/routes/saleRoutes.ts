import { Router } from 'express';
import { saleController } from '../controllers/saleController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, saleController.getSales);
router.post('/', requireAuth, saleController.createSale);
router.delete('/:id', requireAuth, saleController.deleteSale);

export default router;
