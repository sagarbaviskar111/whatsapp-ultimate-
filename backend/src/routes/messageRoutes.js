import express from 'express';
import { createCampaign, getInboxMessages, getCampaigns, getCampaignDetails } from '../controllers/messageController.js';

const router = express.Router();

const mockUser = (req, res, next) => {
  req.user = { _id: '60f7a5b6c2214316d8cb27aa' };
  next();
};

router.route('/campaign')
      .get(mockUser, getCampaigns)
      .post(mockUser, createCampaign);

router.route('/campaign/:id')
      .get(mockUser, getCampaignDetails);

router.route('/inbox')
      .get(mockUser, getInboxMessages);

export default router;
