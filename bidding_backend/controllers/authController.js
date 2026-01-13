// controllers/authController.js
const User = require('/Users/Inventco/Desktop/projects/bidingapp/bidding_backend/models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require("express-validator");

exports.registerInitialSuperAdmin = async (req, res) => {
  try {
    const count = await User.countDocuments();
    if (count > 0) return res.status(400).json({ message: 'Initial user already exists' });

    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: 'superadmin' });

    res.json({ user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.error('registerInitialSuperAdmin error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.login = async (req, res) => {
  // express-validator checks should run before this handler
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ message: "Invalid input", errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    // password is select: false by default => explicitly select it
    const user = await User.findOne({ email }).select('+password');
    let active;
    if(!user.isActive) {
      active = false;
    }
    else {
      active = true;
    }
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const ok = password == user.password;
    const ok1 = await bcrypt.compare(password, user.password);
    if (!ok && !ok1) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const payload = { id: user._id.toString(), role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({
      token,
      active: active,
      role: user.role,
      name: user.name,
      id: user._id,
    });

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "User doesn't exists." });
  }
};
