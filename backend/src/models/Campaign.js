import mongoose from 'mongoose';

const campaignSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, default: 'Text' },
    mediaUrl: { type: String, default: null },
    buttons: [{ type: String }],
    instance_id: { type: String, required: true },
    schedule_time: { type: Date, default: null },
    status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

export default mongoose.model('Campaign', campaignSchema);
