import mongoose, { Schema } from "mongoose";

const meetingSchema = new Schema({
  user_id: { type: String, required: true },
  meetingCode: { type: String, required: true },
}, {
  timestamps: true // Adds createdAt field
});

const Meeting = mongoose.model("Meeting", meetingSchema);

export { Meeting };
