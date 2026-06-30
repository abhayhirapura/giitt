import { Router } from 'express';
import { getJobs, createJob, updateJobStatus, deleteJob } from '../controllers/job';
import { protect } from '../middleware/auth';

const router = Router();

router.use(protect);

router.get('/', getJobs);
router.post('/', createJob);
router.patch('/:id/status', updateJobStatus);
router.delete('/:id', deleteJob);

export default router;
