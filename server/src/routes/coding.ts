import { Router } from 'express';
import { getCodingProgress, updateHandles } from '../controllers/coding';
import { protect } from '../middleware/auth';

const router = Router();

router.use(protect);

router.get('/', getCodingProgress);
router.put('/handles', updateHandles);

export default router;
