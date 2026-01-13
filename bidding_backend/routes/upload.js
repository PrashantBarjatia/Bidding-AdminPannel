const express = require("express")
const upload = require("../middleware/upload.js")
const uploadToS3 = require("../utils/s3Upload.js")

const router = express.Router();

router.post("/image", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const imageUrl = await uploadToS3(req.file, "bids");

    if (!imageUrl) {
      return res.status(500).json({ message: "Upload failed" });
    }

    res.json({
      success: true,
      url: imageUrl,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
