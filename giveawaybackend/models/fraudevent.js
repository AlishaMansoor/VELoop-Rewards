import mongoose from 'mongoose'
const { Schema } = mongoose;

/**
 * FraudEvent
 * A logged risk signal, not an automatic verdict. No single signal
 * (shared IP, new account, etc.) should be treated as definitive
 * proof of fraud — riskScore/action are produced by combining
 * several signals in the fraud service.
 */
const fraudEventSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null, // may be null for pre-auth signals
      index: true,
    },
    giveawayId: {
      type: Schema.Types.ObjectId,
      ref: 'Giveaway',
      default: null,
      index: true,
    },

    deviceHash: {
      type: String,
      default: null,
      index: true,
    },
    ipHash: {
      type: String,
      default: null, // store a hash, not the raw IP, where policy requires it
    },

    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    riskLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      required: true,
    },

    reason: {
      type: String,
      required: true, // e.g. "Repeated participation attempt"
    },
    // Raw signal breakdown used to compute riskScore (frequency, device reuse, etc.)
    signals: {
      type: Schema.Types.Mixed,
      default: {},
    },

    action: {
      type: String,
      enum: ['ALLOWED', 'FLAGGED', 'BLOCKED'],
      required: true,
    },
  },
  { timestamps: true }
);

const FraudEvent  = mongoose.model('FraudEvent', fraudEventSchema);
export default FraudEvent;