import { sendMessageViaSession } from './whatsappService.js';
import Contact from '../models/Contact.js';
import Campaign from '../models/Campaign.js';
import fs from 'fs';
import path from 'path';

// Native Memory-Based Queue for 0-Config Windows Scaling
// Emulates BullMQ but operates reliably without needing a local Redis server
const messageQueue = [];
let isProcessing = false;

const processQueue = async () => {
  if (isProcessing || messageQueue.length === 0) return;
  isProcessing = true;

  while (messageQueue.length > 0) {
    const job = messageQueue.shift(); // Dequeue
    
    // Check if job is scheduled for the future
    if (job.executeAt > Date.now()) {
      messageQueue.push(job); // Re-queue it
      await new Promise(resolve => setTimeout(resolve, 1000)); // Throttle spin lock
      continue;
    }

    const { contactId, sessionId, targetNumber, formattedMessage, attempt, options } = job;

    try {
      console.log(`Processing queue job for: ${targetNumber}`);
      await sendMessageViaSession(sessionId, targetNumber, formattedMessage, options);
      await Contact.findByIdAndUpdate(contactId, { status: 'sent' });

      // Anti-ban pacing
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Automatic Local Storage Scrubber dynamically implemented to erase orphaned files
      if (options?.mediaUrl) {
        const dependencies = messageQueue.filter(j => j.options?.mediaUrl === options.mediaUrl).length;
        if (dependencies === 0) {
          try {
             const absPath = path.resolve(options.mediaUrl);
             if (fs.existsSync(absPath)) fs.unlinkSync(absPath);
          } catch(e) { console.log('Clean failure dropped implicitly') }
        }
      }
      
    } catch (error) {
      console.log(`Background queue failed for ${targetNumber}. Err: ${error.message}`);
      
      // Retry mechanism matching BullMQ
      if (attempt < 3 && !error.message.includes('expired')) {
        console.log(`Retrying... (${attempt}/3)`);
        job.attempt += 1;
        job.executeAt = Date.now() + 5000; // 5s backoff
        messageQueue.push(job);
      } else {
        await Contact.findByIdAndUpdate(contactId, { status: 'failed', error: error.message });
      }
    }
  }

  isProcessing = false;
};

// Queue Setup Function
export const enqueueMessage = async (contactId, sessionId, targetNumber, formattedMessage, delayMs = 0, options = {}) => {
  messageQueue.push({
    contactId,
    sessionId,
    targetNumber,
    formattedMessage,
    options,
    attempt: 1,
    executeAt: Date.now() + delayMs
  });
  
  // Kick off background worker asyncly without blocking standard Express thread
  processQueue().catch(console.error);
};
