import { Router } from 'express';
import { createInterview, getInterview, submitAnswer, completeInterview, getInterviewHistory } from '../controllers/interview';
import { protect } from '../middleware/auth';

const router = Router();

router.use(protect);

router.post('/', createInterview);
router.get('/', getInterviewHistory);
router.get('/:id', getInterview);
router.post('/:id/submit', submitAnswer);
router.post('/:id/complete', completeInterview);

export default router;
