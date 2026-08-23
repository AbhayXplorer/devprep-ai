import express from 'express';
import {
  startInterview,
  addMessage,
  endInterview,
  getInterviews,
  getInterview
} from '../controllers/interviewController.js';
import { protect } from '../controllers/authController.js';

const router = express.Router();

router.use(protect);

router.post('/start', startInterview);
router.post('/:id/message', addMessage);
router.post('/:id/end', endInterview);
router.get('/', getInterviews);
router.get('/:id', getInterview);

export default router;
