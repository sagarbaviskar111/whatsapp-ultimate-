import mongoose from 'mongoose';

const inboxMessageSchema = mongoose.Schema({
  instance_id: { type: String, required: true },
  fromNumber: { type: String, required: true },
  pushName: { type: String, default: 'Unknown' },
  messageText: { type: String, default: '' },
  messageType: { type: String, default: 'text' },
  timestamp: { type: Date, default: Date.now },
  read: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('InboxMessage', inboxMessageSchema);
