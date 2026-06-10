const mongoose = require('mongoose');
const { Schema } = mongoose;

const HistorySchema = new Schema({
  algorithm: String,
  result: Schema.Types.Mixed,
  timestamp: { type: Date, default: Date.now },
  shareId: String
});

const UserSchema = new Schema({
  username: { type: String, unique: true },
  passwordHash: String,
  history: [HistorySchema]
});

const User = mongoose.model('User', UserSchema);
const History = mongoose.model('History', HistorySchema);

module.exports = { User, History };
