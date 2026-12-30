import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 120 },
  passwordHash: { type: String, required: true, select: false }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
