const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const permit = require('../middleware/permit');

const {
  createAdmin,
  createUser,
  getUsers,
  deleteAdmin,
  deleteUser,
  changePassword,
  activeToggleAdmin,
  activeToggleUser
} = require('../controllers/userController');

// ================= SUPER ADMIN ROUTES =================
router.post('/create-admin', auth, permit('superadmin'), createAdmin);
router.get('/admins', auth, permit('superadmin'), getUsers);
router.delete('/admin/:id', auth, permit('superadmin'), deleteAdmin);
router.patch('/admin/:id/status', auth, permit('superadmin'), activeToggleAdmin);

// ================= ADMIN ROUTES =================
router.post('/create-user', auth, permit('admin'), createUser);
router.get('/users', auth, permit('admin'), getUsers);
router.delete('/user/:id', auth, permit('admin'), deleteUser);
router.patch('/user/:id/status', auth, permit('admin'), activeToggleUser);


router.get('/user', auth, permit('user'), getUsers);
router.post("/change-password", auth, changePassword);

module.exports = router;
