import { Router } from 'express';
import { getLeaves, createLeave, updateLeave } from '../controllers/Leave.controller.js';
import { protect } from '../middleware/auth.js';

const leaveRouter = Router();

leaveRouter.get('/', protect, getLeaves);
leaveRouter.post('/', protect, createLeave);
leaveRouter.put('/:id', protect, updateLeave);

export default leaveRouter;
