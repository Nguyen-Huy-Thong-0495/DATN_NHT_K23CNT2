import { Router } from 'express';
import {getLeads,createLead,updateLeadStatus,addLeadActivity,deleteLead,} from '../controllers/lead.controller';

const router = Router();

router.get('/', getLeads);
router.post('/', createLead);
router.patch('/:id/status', updateLeadStatus);
router.post('/:id/activities', addLeadActivity);
router.delete('/:id', deleteLead);

export default router;