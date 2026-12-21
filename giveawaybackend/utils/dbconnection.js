import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URL);
    console.log(`MongoDB Connected Successfully!`);
  } catch (error) {
    console.error(`Error in DB connection: ${error.message}`);
    process.exit(1); // Stop the app if DB connection fails
  }
};

export default connectDB;