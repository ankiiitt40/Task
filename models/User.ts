/**
 * models/User.ts
 *
 * Mongoose schema for the User collection.
 * Passwords are stored as bcrypt hashes — never plaintext.
 */

import mongoose, { Document, Model, Schema } from 'mongoose'

export interface IUser extends Document {
  email: string
  password: string // hashed
  createdAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // only createdAt for users
  }
)

// Prevent model re-compilation during hot reload (Next.js dev mode quirk)
const User: Model<IUser> =
  mongoose.models.User ?? mongoose.model<IUser>('User', UserSchema)

export default User
