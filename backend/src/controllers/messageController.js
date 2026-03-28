import Campaign from '../models/Campaign.js';
import Contact from '../models/Contact.js';
import InboxMessage from '../models/InboxMessage.js';
import Device from '../models/Device.js';
import { enqueueMessage } from '../services/queueService.js';

export const getInboxMessages = async (req, res) => {
  try {
    const messages = await InboxMessage.find().sort({ timestamp: -1 }).limit(1000);
    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ user: req.user._id }).sort({ createdAt: -1 });
    // Enhancing with contact counts natively
    const enhancedCampaigns = await Promise.all(campaigns.map(async (c) => {
       const count = await Contact.countDocuments({ campaign_id: c._id });
       return { ...c.toObject(), contactCount: count };
    }));
    res.json(enhancedCampaigns);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getCampaignDetails = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ _id: req.params.id, user: req.user._id });
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    const contacts = await Contact.find({ campaign_id: campaign._id });
    res.json({ campaign, contacts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createCampaign = async (req, res) => {
  try {
    const { name, instance_id, message, type, schedule_time, contacts, mediaUrl, buttons } = req.body;

    // Validation
    if (!name || !instance_id || !message || !contacts || contacts.length === 0) {
      return res.status(400).json({ message: 'Missing required campaign fields.' });
    }

    // Verify Instance Ownership
    const device = await Device.findOne({ sessionId: instance_id, user: req.user._id });
    if (!device) {
      return res.status(404).json({ message: 'Requested broadcasting instance is disconnected or invalid.' });
    }

    // 1. Create Campaign Record
    const campaign = await Campaign.create({
      name,
      message,
      type: type || 'Text',
      mediaUrl: mediaUrl || null,
      buttons: buttons || [],
      instance_id,
      schedule_time: schedule_time ? new Date(schedule_time) : null,
      status: schedule_time ? 'pending' : 'processing',
      user: req.user._id
    });

    // 2. Map & Create Contacts bulk
    const contactDocs = contacts.map(c => ({
      campaign_id: campaign._id,
      name: c.name || '',
      number: c.number,
      var1: c.variables?.var1 || '',
      var2: c.variables?.var2 || ''
    }));
    
    const savedContacts = await Contact.insertMany(contactDocs);

    // 3. Dispatch to Queue (Redis BullMQ or Native Fallback)
    // If it's scheduled, we calculate the ms delay
    let delayMs = 0;
    if (schedule_time) {
      delayMs = new Date(schedule_time).getTime() - Date.now();
      if (delayMs < 0) delayMs = 0;
    }

    res.status(201).json({ message: 'Campaign successfully queued.', campaign, messages_processed: savedContacts.length });

    // Background push (non-blocking)
    let spreadDelay = delayMs;
    for (const contact of savedContacts) {
      // Dynamic rendering native mapping
      let personalizedMsg = message
        .replace('{{name}}', contact.name || '')
        .replace('{{number}}', contact.number || '')
        .replace('{{var1}}', contact.var1 || '')
        .replace('{{var2}}', contact.var2 || '');

      await enqueueMessage(contact._id, instance_id, contact.number, personalizedMsg, spreadDelay, {
        type: type || 'Text',
        mediaUrl: mediaUrl || null,
        buttons: buttons || []
      });
      
      // Throttle default delay organically by adding 500ms between jobs to avoid aggressive bans
      spreadDelay += 500;
    }

    if(!schedule_time) {
      await Campaign.findByIdAndUpdate(campaign._id, { status: 'completed' });
    }

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
