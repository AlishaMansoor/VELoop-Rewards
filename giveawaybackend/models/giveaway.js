import mongoose from 'mongoose'
const { Schema } = mongoose;


const giveawaySchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true, // auto-generated from title server-side, not a form field
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      default: '',
    },

    status: {
      type: String,
      enum: ['UPCOMING', 'ACTIVE', 'ENDED', 'ARCHIVED'],
      default: 'UPCOMING',
      required: true,
      index: true,
      // Computed server-side from startAt/endAt at creation time — never a
      // field the admin sets directly in the add-giveaway form.
    },
    // Entry requirement — authoritative values the backend checks against balance
    entryCurrency: {
      type: String,
      enum: ['VE', 'SVE', 'TOKEN'],
      required: true,
    },
    entryFee: {
      type: Number,
      required: true,
      min: 0,
    },

    startAt: {
      type: Date,
      required: true,
    },
    endAt: {
      type: Date,
      required: true,
    },

    prizes: [{
        type: Schema.Types.ObjectId,
        ref: 'Prize',
      }]
      ,
    

    // Which admin created this giveaway — useful for audit, not shown publicly
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Denormalized counter for fast stats display — must be kept in sync
    // by the service layer, never trusted as the source of truth for validation
    participantCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Fast lookup of the current active/upcoming giveaway
giveawaySchema.index({ status: 1, startAt: 1, endAt: 1 });

const Giveaway = mongoose.model('Giveaway', giveawaySchema);
export default Giveaway;