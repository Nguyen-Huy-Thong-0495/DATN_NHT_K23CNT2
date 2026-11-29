import { Router } from 'express';
import {
  getAccounts,
  createAccount,
  updateAccountStatus,
  deleteAccount,
  getTickets,
  createTicket,
  updateTicketStatus,
  deleteTicket,
} from '../controllers/postsales.controller';

const router = Router();

// Routes cho Khách hàng chính thức
router.get('/accounts', getAccounts);
router.post('/accounts', createAccount);
router.patch('/accounts/:id/status', updateAccountStatus);
router.delete('/accounts/:id', deleteAccount);

// Routes cho Support Tickets
router.get('/tickets', getTickets);
router.post('/tickets', createTicket);
router.patch('/tickets/:id/status', updateTicketStatus);
router.delete('/tickets/:id', deleteTicket);

export default router;