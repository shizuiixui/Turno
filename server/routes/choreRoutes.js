import express from 'express';
import {
  getChores,
  createChore,
  updateChore,
  deleteChore,
  completeChore,
} from '../controllers/choreController.js';

const router = express.Router();

router.get('/', getChores);
router.post('/', createChore);
router.put('/:id', updateChore);
router.delete('/:id', deleteChore);
router.post('/:id/complete', completeChore);

export default router;
