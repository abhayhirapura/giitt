import { Router } from 'express';
import { register } from '../controllers/auth';
import { validateRequest } from '../middleware/validate';
import { registerSchema } from '../validators/auth';

const router = Router();

router.post('/register', validateRequest(registerSchema), register);

export default router;
