import mongoose from 'mongoose'
const { Schema } = mongoose;


const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // never returned by default on .find()/.findOne()
    },

    role: {
      type: String,
      enum: ['USER', 'ADMIN'],
      default: 'ADMIN',
    },

    balances: {
      VE: { type: Number, default: 0, min: 0 },
      SVE: { type: Number, default: 0, min: 0 },
      TOKEN: { type: Number, default: 0, min: 0 },
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
export default User;