import mongoose from 'mongoose';

const pulseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    dayKey: { type: String, required: true },
    mood: {
      type: String,
      enum: ['great', 'good', 'ok', 'low', 'struggling'],
      required: true,
    },
    blockers: { type: String, default: '' },
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

// Remove 'next' from the arguments
pulseSchema.pre('save', async function () {
  const pulse = this;

  // Logic to set the dayKey if it's not already set
  if (!pulse.dayKey) {
    pulse.dayKey = new Date().toISOString().split('T')[0];
  }
  
  // No next() call needed here; just returning is enough
});

pulseSchema.index({ userId: 1, teamId: 1, dayKey: 1 }, { unique: true });

export default mongoose.model('Pulse', pulseSchema);
