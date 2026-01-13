const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const permit = require('../middleware/permit');
const { createBid, deleteBid, getMyBids } = require('../controllers/bidController');
const upload = require('../middleware/upload');

router.post('/create', auth, permit('user', 'admin', 'superadmin'), upload.single("image"), createBid);
router.get('/my', auth, getMyBids);
router.delete('/delete/:id', auth, permit('user', 'admin'), deleteBid);

module.exports = router;