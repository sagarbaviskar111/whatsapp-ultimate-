import mongoose from 'mongoose';

const autoReplySchema = mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true },
  name: { type: String, required: true },
  keyword: { type: String, required: true },
  matchType: { type: String, enum: ['Exact', 'Contains'], default: 'Contains' },
  replyText: { type: String, required: true },
  enabled: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('AutoReplyRule', autoReplySchema);
