import express from 'express';
import {
  createApartment,
  joinApartmentByCode,
  getApartmentById,
} from '../controllers/apartmentController.js';

const router = express.Router();

router.post('/', createApartment);
router.post('/join', joinApartmentByCode);
router.get('/:id', getApartmentById);

export default router;
