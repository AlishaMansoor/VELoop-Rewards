import mongoose from 'mongoose'
const { Schema } = mongoose;

/**
 * PrizeClaim
 * Holds sensitive fulfillment details. This document must never be
 * returned from public winner-list endpoints, logged, or included in
 * URLs — only the authenticated owner and authorized admin flows may
 * read it.
 */
const prizeClaimSchema = new Schema(
  {
    winnerId: {
      type: Schema.Types.ObjectId,
      ref: 'GiveawayWinner',
      required: true,
      unique: true, // one claim record per winner record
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
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Determined server-side from Prize.prizeType — never trusted from the client
    claimType: {
      type: String,
      enum: ['PHYSICAL', 'GIFT_CARD'],
      required: true,
    },

    // Populated only when claimType === 'PHYSICAL'
    physicalDetails: {
      fullName: { type: String, default: null },
      phoneNumber: { type: String, default: null },
      address: { type: String, default: null },
      city: { type: String, default: null },
      state: { type: String, default: null },
      pinCode: { type: String, default: null },
    },

    // Populated only when claimType === 'GIFT_CARD'
    giftCardDetails: {
      email: { type: String, default: null },
    },

    status: {
      type: String,
      enum: ['NOT_SUBMITTED', 'SUBMITTED', 'PROCESSING', 'COMPLETED', 'EXPIRED'],
      default: 'NOT_SUBMITTED',
      index: true,
    },

    claimDeadline: {
      type: Date,
      required: true, // set from Prize.claimWindowDays at winner-selection time
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    processedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const PrizeClaim = mongoose.model('PrizeClaim', prizeClaimSchema);
export default PrizeClaim;