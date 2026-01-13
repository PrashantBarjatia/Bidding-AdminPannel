// src/components/SuperAdminDashboard.jsx
import React, { useEffect, useMemo, useState } from "react";
import API from "../api";
import { logout, getAuth } from "../auth";
import { useNavigate } from "react-router-dom";

import DeleteIcon from "@mui/icons-material/Delete";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import LockIcon from "@mui/icons-material/Lock";

import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Container,
  Paper,
  Stack,
  Avatar,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  createTheme,
  ThemeProvider,
  CssBaseline,
  Divider,
  Switch,
  Tooltip,
  useMediaQuery,
  ListItemButton,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";

import MenuIcon from "@mui/icons-material/Menu";
import PeopleIcon from "@mui/icons-material/People";
import AddIcon from "@mui/icons-material/Add";
import LogoutIcon from "@mui/icons-material/Logout";
import SearchIcon from "@mui/icons-material/Search";
import { Severity, ShowToast } from "../helper/toast";
import { DataGrid } from "@mui/x-data-grid";

import InputAdornment from "@mui/material/InputAdornment";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

const drawerWidth = 240;

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const auth = getAuth() || {};

  // ✅ Responsive
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("md"));

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState({ admins: false });

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const [search, setSearch] = useState("");

  const [anchorEl, setAnchorEl] = useState(null);
  const openProfileMenu = Boolean(anchorEl);

  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // ✅ real-time validation states
  const [passwordErrors, setPasswordErrors] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordTouched, setPasswordTouched] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const [actionLoading, setActionLoading] = useState(false);

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
    create: false,
  });

  // ✅ Create Admin validation states
  const [createErrors, setCreateErrors] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [createTouched, setCreateTouched] = useState({
    name: false,
    email: false,
    password: false,
  });

  const handleProfileClick = (event) => setAnchorEl(event.currentTarget);
  const handleProfileClose = () => setAnchorEl(null);

  const localTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: "dark",
          primary: { main: "#1976d2" },
          background: { default: "#0b0f14", paper: "#0e1216" },
          text: { primary: "#e6eef8", secondary: "#9fb3d6" },
        },
        components: {
          MuiAppBar: { defaultProps: { elevation: 2 } },
        },
      }),
    []
  );

  const toggleDrawer = () => setSidebarOpen((prev) => !prev);

  // ✅ Email validation
  const validateEmail = (email) => {
    if (!email) return "Email is required";
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!re.test(email)) return "Enter a valid email address";
    return "";
  };

  // ✅ Create Admin password validation
  const validateCreatePassword = (password) => {
    if (!password) return "Password is required";
    if (password.length < 8) return "Password must be at least 8 characters";

    const upper = /[A-Z]/;
    const lower = /[a-z]/;
    const number = /[0-9]/;

    if (!upper.test(password)) return "Password must include 1 uppercase letter";
    if (!lower.test(password)) return "Password must include 1 lowercase letter";
    if (!number.test(password)) return "Password must include 1 number";

    return "";
  };

  // ✅ Validate create form
  const validateCreateForm = (f) => {
    const errors = { name: "", email: "", password: "" };
    if (!f.name?.trim()) errors.name = "Name is required";
    errors.email = validateEmail(f.email?.trim());
    errors.password = validateCreatePassword(f.password?.trim());
    return errors;
  };

  // ✅ Create form valid?
  const isCreateFormValid = useMemo(() => {
    const errs = validateCreateForm(form);
    return !errs.name && !errs.email && !errs.password;
  }, [form]);

  // ✅ helper: validate new password
  const validateNewPassword = (newPassword, currentPassword) => {
    if (!newPassword) return "New password is required";
    if (newPassword.length < 8) return "New password must be at least 8 characters";

    const upper = /[A-Z]/;
    const lower = /[a-z]/;
    const number = /[0-9]/;
    const special = /[^A-Za-z0-9]/;

    if (!upper.test(newPassword)) return "Must include at least 1 uppercase letter";
    if (!lower.test(newPassword)) return "Must include at least 1 lowercase letter";
    if (!number.test(newPassword)) return "Must include at least 1 number";
    if (!special.test(newPassword)) return "Must include at least 1 special character";

    if (currentPassword && newPassword === currentPassword) {
      return "New password cannot be same as current password";
    }

    return "";
  };

  // ✅ validate all password fields (for real-time)
  const validatePasswordForm = (form) => {
    const errors = {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    };

    const current = form.currentPassword?.trim();
    const newP = form.newPassword?.trim();
    const confirm = form.confirmPassword?.trim();

    if (!current) errors.currentPassword = "Current password is required";
    errors.newPassword = validateNewPassword(newP, current);

    if (!confirm) errors.confirmPassword = "Confirm password is required";
    else if (newP !== confirm) errors.confirmPassword = "Passwords do not match";

    return errors;
  };

  // ✅ compute if form is valid
  const isPasswordFormValid = useMemo(() => {
    const errs = validatePasswordForm(passwordForm);
    return !errs.currentPassword && !errs.newPassword && !errs.confirmPassword;
  }, [passwordForm]);

  const fetchAdmins = async () => {
    setLoading((s) => ({ ...s, admins: true }));
    try {
      const { data } = await API.get("/users/admins");
      const onlyAdmins = (data.users || []).filter((u) => u.role === "admin");

      if (auth.id) {
        const filtered = onlyAdmins.filter((u) => !u.createdBy || u.createdBy === auth.id);
        setAdmins(filtered);
      } else {
        setAdmins(onlyAdmins);
      }
    } catch (err) {
      console.error("fetchAdmins:", err);
      ShowToast(err?.response?.data?.message || "Failed to load admins", Severity.ERROR);
    } finally {
      setLoading((s) => ({ ...s, admins: false }));
    }
  };

  useEffect(() => {
    fetchAdmins();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleAdminStatus = async (adminId, isActive) => {
    try {
      await API.patch(`/users/admin/${adminId}/status`, { isActive });
      ShowToast(
        isActive ? "Admin activated successfully" : "Admin deactivated successfully",
        Severity.SUCCESS
      );
      fetchAdmins();
    } catch (err) {
      console.error("toggleAdminStatus:", err);
      ShowToast(err?.response?.data?.message || "Failed to update admin status", Severity.ERROR);
    }
  };

  const deleteAdmin = async (adminId) => {
    const confirmed = window.confirm("Are you sure you want to delete this admin?");
    if (!confirmed) return;

    try {
      setActionLoading(true);
      await API.delete(`/users/admin/${adminId}`);
      ShowToast("Admin deleted successfully", Severity.SUCCESS);
      fetchAdmins();
    } catch (err) {
      console.error("deleteAdmin:", err);
      ShowToast(err?.response?.data?.message || "Failed to delete admin", Severity.ERROR);
    } finally {
      setActionLoading(false);
    }
  };

  // ✅ Change password submit
  const handleChangePassword = async () => {
    setPasswordTouched({
      currentPassword: true,
      newPassword: true,
      confirmPassword: true,
    });

    const errs = validatePasswordForm(passwordForm);
    setPasswordErrors(errs);

    if (errs.currentPassword || errs.newPassword || errs.confirmPassword) {
      ShowToast("Please fix the errors", Severity.ERROR);
      return;
    }

    try {
      setActionLoading(true);

      await API.post("/users/change-password", {
        currentPassword: passwordForm.currentPassword.trim(),
        newPassword: passwordForm.newPassword.trim(),
      });

      ShowToast("Password changed successfully", Severity.SUCCESS);

      setChangePasswordOpen(false);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordErrors({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordTouched({ currentPassword: false, newPassword: false, confirmPassword: false });
      setShowPasswords({ current: false, new: false, confirm: false, create: false });

      logout();
      navigate("/login");
    } catch (err) {
      console.error("change-password:", err);
      ShowToast(err?.response?.data?.message || "Failed to change password", Severity.ERROR);
    } finally {
      setActionLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    ShowToast("Logout successful", Severity.SUCCESS);
    navigate("/login");
  };

  const createAdmin = async (e) => {
    e?.preventDefault();

    setCreateTouched({ name: true, email: true, password: true });
    const errs = validateCreateForm(form);
    setCreateErrors(errs);

    if (errs.name || errs.email || errs.password) {
      ShowToast("Please fix the form errors", Severity.ERROR);
      return;
    }

    try {
      setActionLoading(true);

      await API.post("/users/create-admin", { ...form });

      ShowToast("Admin created successfully", Severity.SUCCESS);

      setForm({ name: "", email: "", password: "" });
      setCreateErrors({ name: "", email: "", password: "" });
      setCreateTouched({ name: false, email: false, password: false });

      setCreateOpen(false);
      fetchAdmins();
    } catch (err) {
      console.error("createAdmin:", err);
      ShowToast(err?.response?.data?.message || "Failed to create admin", Severity.ERROR);
    } finally {
      setActionLoading(false);
    }
  };

  // ✅ realtime validation helper
  const handlePasswordChange = (key, value) => {
    const updated = { ...passwordForm, [key]: value };
    setPasswordForm(updated);
    setPasswordErrors(validatePasswordForm(updated));
  };

  const handlePasswordBlur = (key) => {
    setPasswordTouched((t) => ({ ...t, [key]: true }));
    setPasswordErrors(validatePasswordForm(passwordForm));
  };

  const filteredAdmins = admins.filter((a) =>
    `${a.name || ""} ${a.email || ""}`.toLowerCase().includes(search.toLowerCase())
  );

  const adminColumns = [
    {
      field: "sno",
      headerName: "S.No.",
      width: 80,
      sortable: false,
      renderCell: (params) => params.api.getRowIndexRelativeToVisibleRows(params.id) + 1,
    },
    {
      field: "name",
      headerName: "Admin",
      flex: 1,
      minWidth: 220,
      renderCell: (params) => {
        const name = params.value || "Admin";
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Avatar sx={{ bgcolor: "primary.main", width: 36, height: 36 }}>
              {name.charAt(0).toUpperCase()}
            </Avatar>
            <Typography fontWeight={500}>{name}</Typography>
          </Box>
        );
      },
    },
    { field: "email", headerName: "Email", flex: 1, minWidth: 220 },
    {
      field: "isActive",
      headerName: "Active",
      width: 120,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <Switch
          checked={Boolean(params.row.isActive)}
          color="success"
          onChange={(e) => toggleAdminStatus(params.row._id, e.target.checked)}
        />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <IconButton
          color="error"
          onClick={() => deleteAdmin(params.row._id)}
          disabled={actionLoading}
        >
          <DeleteIcon />
        </IconButton>
      ),
    },
  ];

  // ✅ Drawer UI (Responsive)
  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 2 }}>
        <Avatar sx={{ bgcolor: "primary.main", width: 40, height: 40 }}>
          {(auth?.name || "S").charAt(0).toUpperCase()}
        </Avatar>

        {(sidebarOpen || isMobile) && (
          <Box>
            <Typography variant="subtitle1" fontWeight={600}>
              {auth?.name || "Super Admin"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {auth?.role || "superadmin"}
            </Typography>
          </Box>
        )}
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.04)" }} />

      <List sx={{ py: 1 }}>
        <ListItem disablePadding>
          <ListItemButton selected>
            <Tooltip title={sidebarOpen ? "" : "Admin"} placement="right">
              <ListItemIcon
                sx={{
                  color: "primary.main",
                  minWidth: 0,
                  mr: sidebarOpen || isMobile ? 2 : "auto",
                  justifyContent: "center",
                }}
              >
                <PeopleIcon />
              </ListItemIcon>
            </Tooltip>
            {(sidebarOpen || isMobile) && <ListItemText primary="Admin" />}
          </ListItemButton>
        </ListItem>
      </List>

      <Box sx={{ flex: 1 }} />

      <Divider sx={{ borderColor: "rgba(255,255,255,0.04)" }} />

      <List sx={{ p: 1 }}>
        <ListItem disablePadding>
          <Button
            className="logout-btn-sidebar"
            variant="contained"
            color="error"
            fullWidth
            startIcon={(sidebarOpen || isMobile) ? <LogoutIcon /> : null}
            onClick={() => setLogoutOpen(true)}
            sx={{
              minWidth: 0,
              px: (sidebarOpen || isMobile) ? 2 : 1,
              justifyContent: (sidebarOpen || isMobile) ? "flex-start" : "center",
            }}
          >
            {(sidebarOpen || isMobile) ? "Logout" : <LogoutIcon />}
          </Button>
        </ListItem>
      </List>
    </Box>
  );

  return (
    <ThemeProvider theme={localTheme}>
      <CssBaseline />

      <Box sx={{ display: "flex", minHeight: "100vh", width: "100%" }}>
        {/* AppBar */}
        <AppBar
          position="fixed"
          color="transparent"
          sx={{ bgcolor: "transparent", zIndex: (t) => t.zIndex.drawer + 1 }}
        >
          <Toolbar sx={{ gap: 2 }}>
            <IconButton edge="start" color="inherit" onClick={toggleDrawer} sx={{ mr: 1 }}>
              <MenuIcon />
            </IconButton>

            <Typography variant="h6" sx={{ flex: 1 }}>
              Super Admin
            </Typography>

            {/* ✅ mobile: icon only */}
            {!isMobile ? (
              <Typography
                variant="subtitle1"
                onClick={handleProfileClick}
                className="profileText"
                sx={{
                  cursor: "pointer",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  userSelect: "none",
                }}
              >
                {auth?.role.charAt(0).toUpperCase() + auth?.role.slice(1) || "Super Admin"} Profile: {auth?.name || "User"}
                <KeyboardArrowDownIcon
                  sx={{
                    fontSize: 20,
                    transition: "transform 0.2s",
                    transform: openProfileMenu ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                />
              </Typography>
            ) : (
              <IconButton color="inherit" onClick={handleProfileClick}>
                <KeyboardArrowDownIcon />
              </IconButton>
            )}
          </Toolbar>
        </AppBar>

        {/* Profile Menu */}
        <Menu
          anchorEl={anchorEl}
          open={openProfileMenu}
          onClose={handleProfileClose}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <MenuItem
            onClick={() => {
              handleProfileClose();
              setChangePasswordOpen(true);
            }}
          >
            <ListItemIcon>
              <LockIcon fontSize="small" />
            </ListItemIcon>
            Change Password
          </MenuItem>

          <Divider />

          <MenuItem
            onClick={() => {
              handleProfileClose();
              setLogoutOpen(true);
            }}
          >
            <ListItemIcon>
              <LogoutIcon fontSize="small" color="error" />
            </ListItemIcon>
            Logout
          </MenuItem>
        </Menu>

        {/* ✅ Responsive Drawer */}
        <Drawer
          variant={isMobile ? "temporary" : "permanent"}
          open={isMobile ? sidebarOpen : true}
          onClose={() => setSidebarOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            width: isMobile ? drawerWidth : sidebarOpen ? drawerWidth : 72,
            flexShrink: 0,
            whiteSpace: "nowrap",
            [`& .MuiDrawer-paper`]: {
              width: isMobile ? drawerWidth : sidebarOpen ? drawerWidth : 72,
              overflowX: "hidden",
              transition: "width 0.25s ease",
              bgcolor: "background.paper",
              borderRight: "1px solid rgba(255,255,255,0.04)",
            },
          }}
        >
          <Box sx={{ mt: 8 }}>{drawer}</Box>
        </Drawer>

        {/* Main content */}
        <Box
          component="main"
          sx={{
            flex: 1,
            mt: 8,
            width: "100%",
            overflowX: "hidden",
            p: { xs: 1, sm: 2, md: 3 },
          }}
        >
          <Container maxWidth={false} disableGutters sx={{ px: { xs: 0, sm: 1, md: 2 } }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 1, sm: 2 },
                borderRadius: 2,
                bgcolor: "background.default",
                border: "1px solid rgba(255,255,255,0.03)",
                minHeight: 400,
              }}
            >
              {/* Header */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", md: "row" },
                  alignItems: { xs: "stretch", md: "center" },
                  justifyContent: "space-between",
                  gap: 1.5,
                  mb: 2,
                }}
              >
                <Typography variant="h5">Admin Management</Typography>

                <Box
                  sx={{
                    display: "flex",
                    gap: 1,
                    alignItems: "center",
                    flexWrap: "wrap",
                    justifyContent: { xs: "stretch", md: "flex-end" },
                  }}
                >
                  <TextField
                    size="small"
                    placeholder="Search..."
                    variant="outlined"
                    onChange={(e) => setSearch(e.target.value)}
                    sx={{
                      bgcolor: "rgba(255,255,255,0.02)",
                      width: { xs: "100%", sm: 260 },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Button
                    variant="contained"
                    onClick={() => setCreateOpen(true)}
                    startIcon={<AddIcon />}
                    sx={{ width: { xs: "100%", sm: "auto" } }}
                  >
                    Create
                  </Button>
                </Box>
              </Box>

              {/* ✅ DataGrid responsive wrapper */}
              <Box sx={{ width: "100%", overflowX: "auto" }}>
                <Box sx={{ minWidth: 900, height: 700 }}>
                  <DataGrid
                    rows={filteredAdmins}
                    columns={adminColumns}
                    getRowId={(row) => row._id}
                    loading={loading.admins}
                    pageSizeOptions={[10, 20, 30]}
                    initialState={{
                      pagination: {
                        paginationModel: { pageSize: 10, page: 0 },
                      },
                    }}
                    sx={{
                      border: "none",
                      ".MuiDataGrid-columnHeaders": {
                        bgcolor: "rgba(255,255,255,0.02)",
                        borderBottom: "1px solid rgba(255,255,255,0.04)",
                      },
                      ".MuiDataGrid-row": {
                        borderBottom: "1px solid rgba(255,255,255,0.02)",
                      },
                    }}
                  />
                </Box>
              </Box>
            </Paper>
          </Container>
        </Box>

        {/* ✅ Change Password Dialog */}
        <Dialog
          open={changePasswordOpen}
          onClose={() => setChangePasswordOpen(false)}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle>Change Password</DialogTitle>

          <DialogContent dividers>
            <Stack spacing={2}>
              <TextField
                label="Current Password"
                type={showPasswords.current ? "text" : "password"}
                fullWidth
                value={passwordForm.currentPassword}
                onChange={(e) => handlePasswordChange("currentPassword", e.target.value)}
                onBlur={() => handlePasswordBlur("currentPassword")}
                error={passwordTouched.currentPassword && Boolean(passwordErrors.currentPassword)}
                helperText={passwordTouched.currentPassword ? passwordErrors.currentPassword : ""}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPasswords((s) => ({ ...s, current: !s.current }))}
                        edge="end"
                      >
                        {showPasswords.current ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="New Password"
                type={showPasswords.new ? "text" : "password"}
                fullWidth
                value={passwordForm.newPassword}
                onChange={(e) => handlePasswordChange("newPassword", e.target.value)}
                onBlur={() => handlePasswordBlur("newPassword")}
                error={passwordTouched.newPassword && Boolean(passwordErrors.newPassword)}
                helperText={
                  passwordTouched.newPassword
                    ? passwordErrors.newPassword || "Min 8 + Upper + Lower + Number + Special"
                    : "Min 8 + Upper + Lower + Number + Special"
                }
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPasswords((s) => ({ ...s, new: !s.new }))}
                        edge="end"
                      >
                        {showPasswords.new ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Confirm New Password"
                type={showPasswords.confirm ? "text" : "password"}
                fullWidth
                value={passwordForm.confirmPassword}
                onChange={(e) => handlePasswordChange("confirmPassword", e.target.value)}
                onBlur={() => handlePasswordBlur("confirmPassword")}
                error={passwordTouched.confirmPassword && Boolean(passwordErrors.confirmPassword)}
                helperText={passwordTouched.confirmPassword ? passwordErrors.confirmPassword : ""}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPasswords((s) => ({ ...s, confirm: !s.confirm }))}
                        edge="end"
                      >
                        {showPasswords.confirm ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Stack>
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setChangePasswordOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleChangePassword}
              disabled={actionLoading || !isPasswordFormValid}
            >
              Update Password
            </Button>
          </DialogActions>
        </Dialog>

        {/* ✅ Logout dialog */}
        <Dialog open={logoutOpen} onClose={() => setLogoutOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle>Confirm Logout</DialogTitle>

          <DialogContent dividers>
            <Typography>Are you sure you want to logout?</Typography>
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setLogoutOpen(false)}>Cancel</Button>
            <Button variant="contained" color="error" startIcon={<LogoutIcon />} onClick={handleLogout}>
              Logout
            </Button>
          </DialogActions>
        </Dialog>

        {/* ✅ Create Admin Dialog */}
        <Dialog open={createOpen} onClose={() => setCreateOpen(false)} fullWidth maxWidth="sm">
          <DialogTitle>Create Admin</DialogTitle>

          <form onSubmit={createAdmin}>
            <DialogContent dividers>
              <Stack spacing={2}>
                <TextField
                  required
                  label="Name"
                  value={form.name}
                  onChange={(e) => {
                    const updated = { ...form, name: e.target.value };
                    setForm(updated);
                    setCreateErrors(validateCreateForm(updated));
                  }}
                  onBlur={() => {
                    setCreateTouched((t) => ({ ...t, name: true }));
                    setCreateErrors(validateCreateForm(form));
                  }}
                  fullWidth
                  error={createTouched.name && Boolean(createErrors.name)}
                  helperText={createTouched.name ? createErrors.name : ""}
                />

                <TextField
                  required
                  label="Email"
                  type="email"
                  value={form.email}
                  onChange={(e) => {
                    const updated = { ...form, email: e.target.value };
                    setForm(updated);
                    setCreateErrors(validateCreateForm(updated));
                  }}
                  onBlur={() => {
                    setCreateTouched((t) => ({ ...t, email: true }));
                    setCreateErrors(validateCreateForm(form));
                  }}
                  fullWidth
                  error={createTouched.email && Boolean(createErrors.email)}
                  helperText={createTouched.email ? createErrors.email : ""}
                />

                <TextField
                  required
                  label="Password"
                  type={showPasswords.create ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => {
                    const updated = { ...form, password: e.target.value };
                    setForm(updated);
                    setCreateErrors(validateCreateForm(updated));
                  }}
                  onBlur={() => {
                    setCreateTouched((t) => ({ ...t, password: true }));
                    setCreateErrors(validateCreateForm(form));
                  }}
                  fullWidth
                  error={createTouched.password && Boolean(createErrors.password)}
                  helperText={
                    createTouched.password
                      ? createErrors.password || "Min 8 + Upper + Lower + Number"
                      : "Min 8 + Upper + Lower + Number"
                  }
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPasswords((s) => ({ ...s, create: !s.create }))}
                          edge="end"
                        >
                          {showPasswords.create ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Stack>
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={actionLoading || !isCreateFormValid}>
                Create Admin
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Box>
    </ThemeProvider>
  );
}
