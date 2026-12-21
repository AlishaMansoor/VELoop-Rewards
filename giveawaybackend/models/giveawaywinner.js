import mongoose from 'mongoose'
const { Schema } = mongoose;

const giveawayWinnerSchema = new Schema(
  {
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
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    participationId: {
      type: Schema.Types.ObjectId,
      ref: 'GiveawayParticipation',
      required: true,
    },

    // How the winner was chosen — useful for audit even if only one method is used today
    selectionMethod: {
      type: String,
      enum: ['RANDOM_DRAW', 'MANUAL', 'RULE_BASED'],
      default: 'RANDOM_DRAW',
    },

    selectedAt: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ['ANNOUNCED', 'CLAIM_PENDING', 'CLAIM_EXPIRED', 'CLAIM_COMPLETED'],
      default: 'ANNOUNCED',
    },
    claimDeadline: {
      type: Date,
      required: true,
    },
  }, 
  { timestamps: true }
);


giveawayWinnerSchema.index({ giveawayId: 1, prizeId: 1, userId: 1 }, { unique: true });

const GiveawayWinner = mongoose.model('GiveawayWinner', giveawayWinnerSchema);
export default GiveawayWinner;