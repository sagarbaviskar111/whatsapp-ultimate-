import mongoose from 'mongoose';

const contactSchema = mongoose.Schema(
  {
    campaign_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true },
    name: { type: String, default: '' },
    number: { type: String, required: true },
    var1: { type: String, default: '' },
    var2: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'sent', 'failed'], default: 'pending' },
    error: { type: String, default: null }
  },
  { timestamps: true }
);

export default mongoose.model('Contact', contactSchema);
