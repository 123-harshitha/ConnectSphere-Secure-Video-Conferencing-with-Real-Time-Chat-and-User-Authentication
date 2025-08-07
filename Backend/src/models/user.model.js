import mongoose, { Schema } from "mongoose";

const userSchema = new Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  token: { type: String, index: true }, // ✅ index for faster lookup
  history: [
    {
      meetingCode: { type: String, required: true },
      date: { type: Date, default: Date.now }
    }
  ]
});

// Optional: remove password when converting to JSON
userSchema.set("toJSON", {
  transform: function (doc, ret) {
    delete ret.password;
    return ret;
  }
});

const User = mongoose.model("User", userSchema);

export { User };
