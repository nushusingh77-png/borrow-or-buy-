const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  contactNo: { type: String, default: "" },
  address: { type: String, default: "" },
  profileImage: { type: String, default: "" },
  role: { type: String, default: "user" }, // 'user' or 'admin'
  isBlocked: { type: Boolean, default: false },
  savedItems: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Item' }]
});

module.exports = mongoose.model("User", userSchema);
