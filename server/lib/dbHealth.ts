import mongoose from 'mongoose';
import connectDB from './db';

/** True when Mongoose has an active connection to MongoDB. */
export function isMongooseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function checkDbConnected(): Promise<boolean> {
  const conn = await connectDB();
  return conn !== null && isMongooseConnected();
}
