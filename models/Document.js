const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  filename: { type: String, required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  department: { type: String },
  uploadDate: { type: Date, default: Date.now },
  accessLevel: { type: String, enum: ["public", "private"], default: "private" },
});

module.exports = mongoose.model("Document", documentSchema);
