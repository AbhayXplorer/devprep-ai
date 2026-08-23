import express from 'express';
import { optimizeResume, getResumes } from '../controllers/resumeController.js';
import { protect } from '../controllers/authController.js';

const router = express.Router();

router.use(protect);

router.post('/analyze', optimizeResume);
router.get('/', getResumes);

export default router;
