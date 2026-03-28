import express from 'express';
import { getDevices, connectDevice, deleteDevice } from '../controllers/deviceController.js';
// Temporary removal of protect for easy testing of QR
// import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Mock user middleware for immediate local testing
const mockUser = (req, res, next) => {
  req.user = { _id: '60f7a5b6c2214316d8cb27aa' };
  next();
};

router.route('/')
      .get(mockUser, getDevices)
      .post(mockUser, connectDevice);

router.route('/:id')
      .delete(mockUser, deleteDevice);

export default router;
