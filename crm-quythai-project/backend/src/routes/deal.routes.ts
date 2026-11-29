import { Router } from 'express';
import { getDeals, createDeal, updateDealStage, deleteDeal } from '../controllers/deal.controller';

const router = Router();

router.get('/', getDeals);
router.post('/', createDeal);
router.patch('/:id/stage', updateDealStage);
router.delete('/:id', deleteDeal);

export default router;