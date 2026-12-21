import mongoose from 'mongoose'
const { Schema } = mongoose;


const giveawayEntryTransactionSchema = new Schema(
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
    participationId: {
      type: Schema.Types.ObjectId,
      ref: 'GiveawayParticipation',
      default: null,
    },

    currency: {
      type: String,
      enum: ['VE', 'SVE', 'TOKEN'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    type: {
      type: String,
      enum: ['ENTRY_FEE', 'REVERSAL', 'ADJUSTMENT'],
      default: 'ENTRY_FEE',
    },

    status: {
      type: String,
      enum: ['PENDING', 'SUCCESS', 'FAILED', 'REVERSED'],
      default: 'PENDING',
      index: true,
    },

    balanceBefore: {
      type: Number,
      required: true,
    },
    balanceAfter: {
      type: Number,
      required: true,
    },

    // Unique per-request key so repeated/rapid clicks on "Join" cannot
    // deduct currency more than once for the same logical request.
    idempotencyKey: {
      type: String,
      required: true,
      unique: true,
    },

    // Human-friendly, globally unique transaction reference for support/audit
    transactionRef: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

const GiveawayEntryTransaction = mongoose.model('GiveawayEntryTransaction', giveawayEntryTransactionSchema);
export default GiveawayEntryTransaction;