import mongoose from 'mongoose';

const deviceSchema = mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    phoneNumber: { type: String },
    status: { type: String, enum: ['connected', 'disconnected', 'pending'], default: 'pending' },
    isBusiness: { type: Boolean, default: false },
    sessionId: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

export default mongoose.model('Device', deviceSchema);
