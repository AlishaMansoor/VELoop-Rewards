import mongoose from 'mongoose'
const { Schema } = mongoose;


const giveawayParticipationSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    giveawayId: {
      type: Schema.Types.ObjectId,
      ref: 'Giveaway',
      required: true,
      index: true,
    },
    prizeId: {
      type: Schema.Types.ObjectId,
      ref: 'Prize',
      required: true,
    },

    entryCurrency: {
      type: String,
      enum: ['VE', 'SVE', 'TOKEN'],
      required: true,
    },
    entryAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Hashed device/session identifier for abuse detection — never raw device data
    deviceHash: {
      type: String,
      default: null,
      index: true,
    },

    status: {
      type: String,
      enum: ['ACTIVE', 'BLOCKED', 'FLAGGED', 'CANCELLED'],
      default: 'ACTIVE',
    },

    joinedAt: {
      type: Date,
      default: Date.now,
    },

    // Links to the GiveawayEntryTransaction created in the same atomic operation
    transactionId: {
      type: Schema.Types.ObjectId,
      ref: 'GiveawayEntryTransaction',
      default: null,
    },
  },
  { timestamps: true }
);

// Database-level guarantee: one participation record per user per giveaway,
// safe against race conditions that an application-level check cannot prevent.
giveawayParticipationSchema.index({ userId: 1, giveawayId: 1 }, { unique: true });

// Supports "one device per giveaway" abuse-prevention rule
giveawayParticipationSchema.index({ giveawayId: 1, deviceHash: 1 });

const GiveawayParticipation = mongoose.model('GiveawayParticipation', giveawayParticipationSchema);
export default GiveawayParticipation;