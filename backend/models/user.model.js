import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    profilePicture: { type: String, default: "" },
    credits: { type: Number, default: 3000 },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", userSchema);
