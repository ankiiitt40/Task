/**
 * models/Task.ts
 *
 * Mongoose schema for the Task collection.
 * Each task belongs to a user via the userId foreign key.
 */

import mongoose, { Document, Model, Schema, Types } from 'mongoose'

export type TaskStatus = 'Pending' | 'Completed'

export interface ITask extends Document {
  title: string
  description?: string
  status: TaskStatus
  userId: Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const TaskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title must be under 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description must be under 1000 characters'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Completed'],
      default: 'Pending',
    },
    // Reference to the User who owns this task
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // Index for faster queries filtering by userId
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
)

const Task: Model<ITask> =
  mongoose.models.Task ?? mongoose.model<ITask>('Task', TaskSchema)

export default Task
