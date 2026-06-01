import mongoose, { Model, Schema } from 'mongoose';

/**
 * Register or retrieve a Mongoose model without the TS2349 union-type error
 * caused by `mongoose.models.X || mongoose.model(...)`.
 */
export function defineModel<T>(name: string, schema: Schema<T>): Model<T> {
  const existing = mongoose.models[name] as Model<T> | undefined;
  return existing ?? mongoose.model<T>(name, schema);
}
