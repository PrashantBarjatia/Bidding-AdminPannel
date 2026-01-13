import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import { saveAuth } from "../auth";

import { Box, Paper, Typography, TextField, Button } from "@mui/material";
import "../style/style.css";

import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

import { Severity, ShowToast } from "../helper/toast";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });

  const [touched, setTouched] = useState({
    email: false,
    password: false,
  });

  const navigate = useNavigate();

  // ✅ Validation Functions
  const validateEmail = (email) => {
    if (!email) return "Email is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return "Enter a valid email";
    return "";
  };

  const validatePassword = (password) => {
    if (!password) return "Password is required";
    if (password.length < 8) return "Password must be at least 8 characters";
    return "";
  };

  // ✅ Realtime Change Handler
  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));

    setErrors((prev) => ({
      ...prev,
      [field]: field === "email" ? validateEmail(value) : validatePassword(value),
    }));
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  // ✅ Submit
  const submit = async (e) => {
    e.preventDefault();

    // Validate before submit
    const emailError = validateEmail(form.email);
    const passError = validatePassword(form.password);

    setErrors({
      email: emailError,
      password: passError,
    });

    setTouched({
      email: true,
      password: true,
    });

    if (emailError || passError) {
      ShowToast("Please fix validation errors", Severity.ERROR);
      return;
    }

    try {
      const { data } = await API.post("/auth/login", form);

      // ✅ Inactive user check
      if (!data.active) {
        ShowToast("Inactive User", Severity.ERROR);
        return;
      }

      localStorage.setItem("token", data.token);

      // ✅ FIXED: role key
      saveAuth({
        token: data.token,
        role: data.role,
        name: data.name,
        id: data.id,
      });

      ShowToast("Login Successful!", Severity.SUCCESS);

      // Navigate by role
      if (data.role === "superadmin") navigate("/superadmin");
      else if (data.role === "admin") navigate("/admin");
      else navigate("/user");
    } catch (err) {
      const msg = err?.response?.data?.message || "Invalid credentials";
      setError(msg);
      ShowToast(msg, Severity.ERROR);
    }
  };

  return (
    <Box className="login-page">
      <Paper elevation={6} className="login-card">
        <Typography variant="h4" className="login-title">
          Welcome Back
        </Typography>

        <form onSubmit={submit}>
          {/* ✅ Email */}
          <TextField
            label="Email"
            fullWidth
            variant="outlined"
            margin="normal"
            value={form.email}
            onChange={(e) => handleChange("email", e.target.value)}
            onBlur={() => handleBlur("email")}
            required
            className="login-field"
            error={touched.email && !!errors.email}
            helperText={touched.email ? errors.email : ""}
          />

          {/* ✅ Password */}
          <TextField
            label="Password"
            type={showPassword ? "text" : "password"}
            fullWidth
            variant="outlined"
            margin="normal"
            value={form.password}
            onChange={(e) => handleChange("password", e.target.value)}
            onBlur={() => handleBlur("password")}
            required
            className="login-field"
            error={touched.password && !!errors.password}
            helperText={touched.password ? errors.password : ""}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword((prev) => !prev)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          {/* Optional error text */}
          {error && <p className="error-text">{error}</p>}

          {/* ✅ Button */}
          <Button
            type="submit"
            variant="contained"
            fullWidth
            className="login-btn"
            disabled={
              !!errors.email ||
              !!errors.password ||
              !form.email ||
              !form.password
            }
          >
            Login
          </Button>
        </form>
      </Paper>
    </Box>
  );
}
