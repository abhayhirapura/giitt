import { Router } from 'express';
import { globalSearch } from '../controllers/search';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/', protect, globalSearch);

export default router;
