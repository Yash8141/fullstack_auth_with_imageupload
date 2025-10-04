import mongoose from "mongoose";
const registerSchema = new mongoose.Schema({
  name: { type: String },
  email: { type: String },
  password: { type: String },
  file_name: { type: String },
  public_id: { type: String },
  image_url: { type: String },
});

export const User = mongoose.model("user", registerSchema);
