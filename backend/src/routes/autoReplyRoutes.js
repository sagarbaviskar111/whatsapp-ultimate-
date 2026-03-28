import express from 'express';
import { getRules, createRule, updateRule, deleteRule } from '../controllers/autoReplyController.js';

const router = express.Router();

const mockUser = (req, res, next) => {
  req.user = { _id: '60f7a5b6c2214316d8cb27aa' }; // Mock standard user payload organically
  next();
};

router.route('/')
  .get(mockUser, getRules)
  .post(mockUser, createRule);

router.route('/:id')
  .put(mockUser, updateRule)
  .delete(mockUser, deleteRule);

export default router;
