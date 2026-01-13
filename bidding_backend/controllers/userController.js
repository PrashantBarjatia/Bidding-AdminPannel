// controllers/userController.js
const bcrypt = require('bcryptjs');
const User = require('../models/User');

exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email exists' });
    debugger;

    const hashed = await bcrypt.hash(password, 10);
    const admin = await User.create({ name, email, password: hashed, role: 'admin', createdBy: req.user._id, isActive: true });

    res.json({ admin: { id: admin._id, name: admin.name, email: admin.email } });
  } catch (err) {
    console.error('createAdmin error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};


exports.activeToggleAdmin = async (req, res) => {
  try {
    const { isActive } = req.body;

    const admin = await User.findOneAndUpdate(
      { _id: req.params.id, role: "admin" },
      { isActive },
      { new: true }
    );

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.json({
      message: "Admin status updated",
      admin
    });
  } catch (err) {
    console.error("activeToggleAdmin:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await User.findOne({ _id: id, role: "admin" });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    await User.deleteOne({ _id: id });

    res.json({ message: "Admin deleted successfully" });
  } catch (err) {
    console.error("deleteAdmin error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


exports.createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email exists' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: 'user', createdBy: req.user._id });

    res.json({ user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.error('createUser error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getUsers = async (req, res) => {
  try {
    let users;
    if (req.user.role === 'superadmin') {
      users = await User.find().select('-password');
    } else if (req.user.role === 'admin') {
      users = await User.find({ createdBy: req.user._id }).select('-password');
    } else if (req.user.role === 'user') {
      users = await User.find({ _id: req.user._id }).select('-password');
    }
     else {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json({ users });
  } catch (err) {
    console.error('getUsers error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findOne({
      _id: id,
      role: "user",
      createdBy: req.user._id
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await User.deleteOne({ _id: id });

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("deleteUser error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.activeToggleUser = async (req, res) => {
  try {
    const { isActive } = req.body;

    const user = await User.findOneAndUpdate(
      { _id: req.params.id, role: "user", createdBy: req.user._id },
      { isActive },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: "User status updated",
      user
    });
  } catch (err) {
    console.error("activeToggleUser:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "All fields are required" });
    }

    // 👇 password explicitly include
    const user = await User.findById(req.user._id).select("+password");


    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(
      currentPassword, 
      user.password
    ) || currentPassword == user.password;

    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Current password is incorrect" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (err) {
    console.error("changePassword error:", err);
    res.status(500).json({ message: "Server error" });
  }
};