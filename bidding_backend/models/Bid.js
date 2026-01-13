const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema({
title: { type: String, required: true },
url: { type: String, required: true },
image: { type: String, required: true },
userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Bid', bidSchema);