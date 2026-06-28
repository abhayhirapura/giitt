import { Router } from 'express';
import { getResumes, uploadResume } from '../controllers/resume';
import { protect } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.use(protect);

router.get('/', getResumes);
router.post('/upload', upload.single('resume'), uploadResume);

export default router;
