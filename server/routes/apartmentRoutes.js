import express from 'express';
import {
  createApartment,
  joinApartmentByCode,
  getApartmentById,
  removeMember,
  leaveApartment,
} from '../controllers/apartmentController.js';

const router = express.Router();

router.post('/', createApartment);
router.post('/join', joinApartmentByCode);
router.get('/:id', getApartmentById);
router.delete('/:id/members/:memberId', removeMember);
router.post('/:id/leave', leaveApartment);

export default router;
