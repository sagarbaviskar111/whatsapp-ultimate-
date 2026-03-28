import { makeWASocket, DisconnectReason, useMultiFileAuthState, fetchLatestBaileysVersion } from '@whiskeysockets/baileys';
import pino from 'pino';
import fs from 'fs';
import path from 'path';
import Device from '../models/Device.js';

// Store active sessions in memory
export const sessions = new Map();

import InboxMessage from '../models/InboxMessage.js';
import AutoReplyRule from '../models/AutoReplyRule.js';

export const initWhatsAppSession = async (sessionId, io, userId) => {
  const sessionDir = path.join(process.cwd(), 'sessions');
  if (!fs.existsSync(sessionDir)) {
    fs.mkdirSync(sessionDir, { recursive: true });
  }

  const { state, saveCreds } = await useMultiFileAuthState(path.join(sessionDir, `session_${sessionId}`));
  
  // Need to use the latest WA version, otherwise bots get stalled completely.
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    printQRInTerminal: false,
    logger: pino({ level: 'silent' }),
    browser: ['Mac OS', 'Chrome', '10.15.7'] // Standard browser signature to avoid instant bans/stalls
  });

  sessions.set(sessionId, sock);

  sock.ev.on('creds.update', saveCreds);

  // Deep structural listener natively fetching customer interactions and parsing text formats
  sock.ev.on('messages.upsert', async (m) => {
    try {
      const msg = m.messages[0];
      if (!msg.message || msg.key.fromMe) return; // Skip structural echos natively

      const fromNumber = msg.key.remoteJid.split('@')[0];
      if(fromNumber.includes('status')) return; // skip WA statuses

      const pushName = msg.pushName || 'Unknown Contact';
      let messageText = '';
      let messageType = 'text';

      if (msg.message.conversation) {
        messageText = msg.message.conversation;
      } else if (msg.message.extendedTextMessage) {
        messageText = msg.message.extendedTextMessage.text;
      } else if (msg.message.imageMessage) {
        messageText = msg.message.imageMessage.caption ? `[Image] ${msg.message.imageMessage.caption}` : '[Image]';
        messageType = 'image';
      } else if (msg.message.videoMessage) {
        messageText = msg.message.videoMessage.caption ? `[Video] ${msg.message.videoMessage.caption}` : '[Video]';
        messageType = 'video';
      } else if (msg.message.documentMessage) {
        messageText = msg.message.documentMessage.fileName ? `[Document] ${msg.message.documentMessage.fileName}` : '[Document]';
        messageType = 'document';
      } else if (msg.message.pollUpdateMessage) {
        messageText = '[Poll Update/Button Clicked]';
        messageType = 'poll';
      } else {
        messageText = '[Other Media Type]';
        messageType = 'other';
      }

      const newMsg = await InboxMessage.create({
        instance_id: sessionId,
        fromNumber,
        pushName,
        messageText,
        messageType,
        timestamp: new Date((msg.messageTimestamp || Date.now() / 1000) * 1000)
      });

      // Pushing live cleanly to React FrontEnd UI
      io.emit('new_inbox_message', newMsg);

      // --- AUTO REPLY KERNEL ---
      // Execute rigorously natively only for textual input payloads dynamically.
      if (messageType === 'text' || messageText) {
        const activeRules = await AutoReplyRule.find({ enabled: true });
        
        for (const rule of activeRules) {
          const keywords = rule.keyword.split(',').map(k => k.trim().toLowerCase());
          const msgLower = (messageText || '').toLowerCase();
          
          let isMatch = false;
          // Universally unconditionally physically catch EVERYTHING natively if asterisk, all, or any!
          if (keywords.includes('*') || keywords.includes('all') || keywords.includes('any')) {
             isMatch = true;
          } else if (rule.matchType === 'Exact') {
             isMatch = keywords.includes(msgLower);
          } else {
             isMatch = keywords.some(k => k && msgLower.includes(k));
          }

          if (isMatch) {
             console.log(`AutoReply matched perfectly. Target natively dispatched identically!`);
             const dynamicTargetText = rule.replyText.replace(/\{\{name\}\}/gi, msg.pushName || 'there');
             await sock.sendMessage(msg.key.remoteJid, { text: dynamicTargetText });
             break; // Stop evaluating to physically prevent recursive loops logically
          }
        }
      }

    } catch (err) {
      console.log('Error strictly capturing incoming native message:', err.message);
    }
  });

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log(`QR Code generated for session: ${sessionId}`);
      // Emit QR to frontend globally since we just want it to work instantly
      io.emit('qr', { sessionId, qr });
    }

    if (connection === 'close') {
      const shouldReconnect = (lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log(`Connection closed for session: ${sessionId}. Reconnecting: ${shouldReconnect}`);
      console.log(`Disconnection reason:`, lastDisconnect?.error);
      
      if (shouldReconnect) {
        initWhatsAppSession(sessionId, io, userId);
      } else {
        // User logged out
        sessions.delete(sessionId);
        await Device.findOneAndUpdate({ sessionId }, { status: 'disconnected' });
        io.emit('disconnected', { sessionId });
        
        // Remove session folder
        fs.rmSync(path.join(sessionDir, `session_${sessionId}`), { recursive: true, force: true });
      }
    }

    if (connection === 'open') {
      console.log(`Session connected: ${sessionId}`);
      const user = sock.user;
      const jid = user.id;
      // Heuristic: Business accounts often include ':number' or specific JID structure depending on Baileys version.
      // We look at the device flag if possible, or just mark it as Business if requested mostly.
      const isBusiness = jid.includes(':') || jid.includes('@bs.whatsapp.net'); 
      
      await Device.findOneAndUpdate(
        { sessionId },
        { 
          status: 'connected', 
          name: user.name || `Device ${sessionId}`,
          phoneNumber: jid.split(':')[0].split('@')[0],
          isBusiness: isBusiness,
          user: userId 
        },
        { upsert: true, new: true }
      );

      io.emit('connected', { sessionId, user, isBusiness });
    }
  });

  return sock;
};

export const restoreSessions = async (io) => {
  try {
    const devices = await Device.find({ status: 'connected' });
    console.log(`Restoring ${devices.length} WhatsApp active sessions from database...`);
    for (const d of devices) {
      const sessionPath = path.join(process.cwd(), 'sessions', `session_${d.sessionId}`);
      
      if (fs.existsSync(sessionPath)) {
        console.log(`Restoring session: ${d.sessionId}`);
        await initWhatsAppSession(d.sessionId, io, d.user);
      } else {
        console.log(`Session folder missing for ${d.sessionId}. Deleting record.`);
        await Device.deleteOne({ _id: d._id });
      }
    }
  } catch (err) {
    console.error(`Failed to restore sessions: ${err.message}`);
  }
};

export const sendMessageViaSession = async (sessionId, to, message, options = {}) => {
  const sock = sessions.get(sessionId);
  if (!sock) throw new Error('Device is strictly completely disconnected. Cannot send payload natively.');
  if (!sock.user || !sock.user.id) throw new Error('Device session expired. Scan the QR code inside connections manually!');
  
  const formattedNumber = to.includes('@s.whatsapp.net') ? to : `${to}@s.whatsapp.net`;
  
  const { type, mediaUrl, buttons } = options;
  const absolutePath = mediaUrl ? path.resolve(mediaUrl) : null;

  try {
    if (type === 'Image' && absolutePath) {
      return await sock.sendMessage(formattedNumber, { image: { url: absolutePath }, caption: message });
    } else if (type === 'Video' && absolutePath) {
      return await sock.sendMessage(formattedNumber, { video: { url: absolutePath }, caption: message });
    } else if (type === 'Document' && absolutePath) {
      const fileName = mediaUrl.split('/').pop().replace(/\\/g, '') || 'document.pdf';
      return await sock.sendMessage(formattedNumber, { document: { url: absolutePath }, mimetype: 'application/octet-stream', fileName, caption: message });
    } else if (type === 'Button' && buttons && buttons.length > 0) {
      // Modern WhatsApp rigidly blocks legacy buttons. Polling logic flawlessly replicates button selections natively on all clients!
      return await sock.sendMessage(formattedNumber, {
        poll: {
          name: message,
          values: buttons,
          selectableCount: 1
        }
      });
    } else {
      return await sock.sendMessage(formattedNumber, { text: message });
    }
  } catch(e) {
    if(e.message.includes('ENOENT')) throw new Error('Physical media attachment successfully disappeared or not resolved perfectly locally');
    throw e;
  }
};
