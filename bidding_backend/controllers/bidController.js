const Bid = require('../models/Bid');
const { uploadToS3 } = require("../utils/s3Upload");

exports.createBid = async (req, res) => {
  try {
    const { title, url, userId } = req.body;

    const imageUrl = await uploadToS3(req.file, "bids");

    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    const bid = await Bid.create({
      title,
      url,
      image: imageUrl,
      userId: userId,
      createdBy: req.user._id,
    });

    res.status(201).json({ message: "Bid created", bid });
  } catch (err) {
    console.error("createBid:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getMyBids = async (req, res) => {
  try {
    let userId;
    if (req.query.userId) {
      userId = req.query.userId;
    }else {
      // Normal user dashboard
      userId = req.user._id;
    }

    const bids = await Bid.find({ userId }).sort({ createdAt: -1 });

    res.json({ bids });
  } catch (err) {
    console.error("getMyBids error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


exports.deleteBid = async (req, res) => {
  try {
    const { id } = req.params;
    const bid = await Bid.findOne({
      _id: id,
    });
    if (!bid) {
      return res.status(404).json({ message: "Bid not found or access denied" });
    }
    await Bid.deleteOne({ _id: id });
    res.json({ message: "Bid deleted successfully" });
  } catch (err) {
    console.error("deleteBid error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
