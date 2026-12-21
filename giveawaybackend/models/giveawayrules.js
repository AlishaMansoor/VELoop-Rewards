import mongoose from 'mongoose'
const { Schema } = mongoose;


const giveawayRulesSchema = new Schema(
  {
    rules: {
      type: [String],
      default: [],
    },
    eligibility: {
      type: String,
      default: '',
    },

    // Which admin last changed the rules — audit trail only
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

const GiveawayRules = mongoose.model('GiveawayRules', giveawayRulesSchema);
export default GiveawayRules;