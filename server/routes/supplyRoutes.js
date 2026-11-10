import express from 'express';
import {
  getSupplies,
  createSupply,
  updateSupply,
  restockSupply,
  deleteSupply,
} from '../controllers/supplyController.js';

const router = express.Router();

router.get('/', getSupplies);
router.post('/', createSupply);
router.put('/:id', updateSupply);
router.patch('/:id/restock', restockSupply);
router.delete('/:id', deleteSupply);

export default router;
