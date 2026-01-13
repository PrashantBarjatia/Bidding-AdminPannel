const express = require("express");
const { body } = require("express-validator");

const router = express.Router();

const authController = require("../controllers/authController");
const { login, registerInitialSuperAdmin } = authController;

// Login with validation
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Enter a valid email"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  login
);

// Register initial super admin
router.post("/register-initial-superadmin", registerInitialSuperAdmin);

module.exports = router;
