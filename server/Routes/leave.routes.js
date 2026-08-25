import { Router } from 'express';
import { getLeaves, createLeave, updateLeave } from '../controllers/Leave.controller.js';
import { protect, protectAdmin } from '../middleware/auth.js';

const leaveRouter = Router();

leaveRouter.get('/', protect, getLeaves);
leaveRouter.post('/', protect, createLeave);
// Approving or rejecting is an admin action: without protectAdmin any employee
// could approve their own request.
leaveRouter.put('/:id', protect, protectAdmin, updateLeave);

export default leaveRouter;
