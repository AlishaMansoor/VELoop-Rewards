import mongoose from 'mongoose'
const { Schema } = mongoose;


const prizeSchema = new Schema(
  {
    giveawayId: {
      type: Schema.Types.ObjectId,
      ref: 'Giveaway',
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true, // e.g. "iPhone 15 Pro"
    },
    image: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
    prizeno: {
      type: String,
      enum: ['1st', '2nd', '3rd']
    },
    winnerCount: {
      type: Number,
      required: true,
      default: 1,
      min: 1
    },

    // PHYSICAL -> collects name/phone/address/city/state/PIN
    // GIFT_CARD -> collects email only
    // DIGITAL -> reserved for future non-physical, non-gift-card rewards
    prizeType: {
      type: String,
      enum: ['PHYSICAL', 'GIFT_CARD', 'DIGITAL'],
      required: true,
    },

  


    // How long a winner has to submit their claim after being selected
    claimWindowDays: {
      type: Number,
      default: 7,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Prize = mongoose.model('Prize', prizeSchema);
export default Prize;