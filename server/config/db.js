import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const connUri = process.env.MONGO_URI || 'mongodb://localhost:27017/devprep-ai';
    const conn = await mongoose.connect(connUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // Do not crash the application during local presentations/fallbacks
    console.log('Continuing server execution... database operations will be offline/mocked if MongoDB is missing.');
  }
};

export default connectDB;
