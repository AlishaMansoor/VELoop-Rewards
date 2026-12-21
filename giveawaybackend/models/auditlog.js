import mongoose from 'mongoose';
const { Schema } = mongoose;

/**
 * AuditLog
 * Append-only record of every important financial/reward action.
 * Write one entry per meaningful event from the service layer
 * (join success, join rejection, fraud flag, claim submitted, etc.)
 * rather than trying to reconstruct history from other collections later.
 */
const auditLogSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    giveawayId: {
      type: Schema.Types.ObjectId,
      ref: 'Giveaway',
      default: null,
      index: true,
    },

    action: {
      type: String,
      enum: [
        'JOIN_GIVEAWAY',
        'ENTRY_FEE_DEDUCTED',
        'JOIN_REJECTED',
        'DUPLICATE_ATTEMPT',
        'FRAUD_FLAGGED',
        'CLAIM_SUBMITTED',
        'CLAIM_PROCESSED',
        'WINNER_SELECTED',
      ],
      required: true,
      index: true,
    },

    amount: {
      type: Number,
      default: null,
    },
    currency: {
      type: String,
      enum: ['VE', 'SVE', 'TOKEN', null],
      default: null,
    },

    result: {
      type: String,
      enum: ['SUCCESS', 'FAILURE'],
      required: true,
    },

    // Correlates this log entry with the originating API request for tracing
    requestId: {
      type: String,
      default: null,
      index: true,
    },

    // Any additional non-sensitive context (error code, prizeId, etc.)
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export default AuditLog;