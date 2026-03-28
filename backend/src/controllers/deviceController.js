import Device from '../models/Device.js';
import { initWhatsAppSession, sessions } from '../services/whatsappService.js';
import crypto from 'crypto';

export const connectDevice = async (req, res) => {
  try {
    const sessionId = crypto.randomBytes(8).toString('hex');
    const device = await Device.create({
      user: req.user._id,
      name: req.body.name || `Device ${sessionId}`,
      sessionId: sessionId,
      status: 'pending'
    });

    // Initialize session asynchronously
    // Pass socket instance attached to req
    initWhatsAppSession(sessionId, req.io, req.user._id);

    res.status(201).json(device);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDevices = async (req, res) => {
  try {
    const devices = await Device.find({ user: req.user._id });
    res.json(devices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteDevice = async (req, res) => {
  try {
    const device = await Device.findById(req.params.id);

    if (!device) {
      return res.status(404).json({ message: 'Device not found' });
    }
    
    // Check if user owns device
    if (device.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Try closing session gracefully
    const sock = sessions.get(device.sessionId);
    if (sock) {
      sock.logout();
      sessions.delete(device.sessionId);
    }

    await device.deleteOne();
    res.json({ message: 'Device removed and session cleared' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
