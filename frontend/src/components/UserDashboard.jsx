// src/components/UserDashboard.jsx
import React, { useEffect, useMemo, useState } from "react";
import API from "../api";
import { logout, getAuth } from "../auth";
import { useNavigate } from "react-router-dom";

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
  Tooltip,
  ListItemButton,
  useMediaQuery,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";

import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import LockIcon from "@mui/icons-material/Lock";
import MenuIcon from "@mui/icons-material/Menu";
import PeopleIcon from "@mui/icons-material/People";
import AddIcon from "@mui/icons-material/Add";
import LogoutIcon from "@mui/icons-material/Logout";
import SearchIcon from "@mui/icons-material/Search";
import DeleteIcon from "@mui/icons-material/Delete";
import InputAdornment from "@mui/material/InputAdornment";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

import { DataGrid } from "@mui/x-data-grid";
import { Severity, ShowToast } from "../helper/toast";

const drawerWidth = 240;

export default function UserDashboard() {
  const navigate = useNavigate();
  const auth = getAuth() || {};

  // ✅ Responsive
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("md"));

  // ✅ Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [logoutOpen, setLogoutOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState({ bids: false, action: false });

  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [anchorEl, setAnchorEl] = useState(null);
  const openProfileMenu = Boolean(anchorEl);

  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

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

  // ✅ Create bid state
  const [imagePreview, setImagePreview] = useState("");

  const [bidForm, setBidForm] = useState({
    title: "",
    url: "",
    image: null,
  });

  const [bidErrors, setBidErrors] = useState({
    title: "",
    url: "",
    image: "",
  });

  const [bidTouched, setBidTouched] = useState({
    title: false,
    url: false,
    image: false,
  });

  const urlRegex = /^https?:\/\/([a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*)?(:\d+)?(\/.*)?$/;

  // ✅ theme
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

  // ----------------------------
  // ✅ MENU + DRAWER HANDLERS
  // ----------------------------
  const toggleDrawer = () => setSidebarOpen((prev) => !prev);

  const handleProfileClick = (event) => setAnchorEl(event.currentTarget);
  const handleProfileClose = () => setAnchorEl(null);

  const startActionLoading = () => setLoading((s) => ({ ...s, action: true }));
  const stopActionLoading = () => setLoading((s) => ({ ...s, action: false }));

  // ----------------------------
  // ✅ VALIDATION HELPERS
  // ----------------------------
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

  const validatePasswordForm = (f) => {
    const errors = { currentPassword: "", newPassword: "", confirmPassword: "" };

    const current = f.currentPassword?.trim();
    const newP = f.newPassword?.trim();
    const confirm = f.confirmPassword?.trim();

    if (!current) errors.currentPassword = "Current password is required";
    errors.newPassword = validateNewPassword(newP, current);

    if (!confirm) errors.confirmPassword = "Confirm password is required";
    else if (newP !== confirm) errors.confirmPassword = "Passwords do not match";

    return errors;
  };

  const isPasswordFormValid = useMemo(() => {
    const errs = validatePasswordForm(passwordForm);
    return !errs.currentPassword && !errs.newPassword && !errs.confirmPassword;
  }, [passwordForm]);

  // ✅ bid validation
  const validateBidForm = (f) => {
    const errors = { title: "", url: "", image: "" };

    if (!f.title?.trim()) errors.title = "Bid title is required";

    if (!f.url?.trim()) errors.url = "URL is required";
    else if (!urlRegex.test(f.url.trim())) errors.url = "Invalid URL format (https://example.com)";

    if (!f.image) errors.image = "Image is required";

    return errors;
  };

  const isBidFormValid = useMemo(() => {
    const errs = validateBidForm(bidForm);
    return !errs.title && !errs.url && !errs.image;
  }, [bidForm]);

  // ----------------------------
  // ✅ API
  // ----------------------------
  const fetchBids = async () => {
    setLoading((s) => ({ ...s, bids: true }));
    try {
      const { data } = await API.get("/bids/my");
      setBids(data.bids || []);
    } catch (err) {
      console.error("fetchBids:", err);
      ShowToast(err?.response?.data?.message || "Failed to load bids", Severity.ERROR);
    } finally {
      setLoading((s) => ({ ...s, bids: false }));
    }
  };

  useEffect(() => {
    fetchBids();
  }, []);

  // ----------------------------
  // ✅ ACTIONS
  // ----------------------------
  const createBid = async (e) => {
    e.preventDefault();
    if (loading.action) return;

    setBidTouched({ title: true, url: true, image: true });

    const errs = validateBidForm(bidForm);
    setBidErrors(errs);

    if (errs.title || errs.url || errs.image) {
      ShowToast("Please fix the form errors", Severity.ERROR);
      return;
    }

    try {
      startActionLoading();

      const formData = new FormData();
      formData.append("title", bidForm.title.trim());
      formData.append("url", bidForm.url.trim());
      formData.append("image", bidForm.image);

      if (auth?.id) formData.append("userId", auth.id);

      const res = await API.post("/bids/create", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      ShowToast("Bid created successfully", Severity.SUCCESS);

      if (res?.data?.bid) setBids((prev) => [res.data.bid, ...prev]);
      else fetchBids();

      // reset
      setBidForm({ title: "", url: "", image: null });
      setBidErrors({ title: "", url: "", image: "" });
      setBidTouched({ title: false, url: false, image: false });
      setImagePreview("");

      setCreateOpen(false);
    } catch (err) {
      console.error("createBid:", err);
      ShowToast(err?.response?.data?.message || "Failed to create bid", Severity.ERROR);
    } finally {
      stopActionLoading();
    }
  };

  const deleteBid = async (id) => {
    if (loading.action) return;

    const confirmed = window.confirm("Are you sure you want to delete this bid?");
    if (!confirmed) return;

    try {
      startActionLoading();
      await API.delete(`/bids/delete/${id}`);

      ShowToast("Bid deleted successfully", Severity.SUCCESS);
      setBids((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      console.error("deleteBid:", err);
      ShowToast(err?.response?.data?.message || "Failed to delete bid", Severity.ERROR);
    } finally {
      stopActionLoading();
    }
  };

  const handleChangePassword = async () => {
    if (loading.action) return;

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
      startActionLoading();

      await API.post("/users/change-password", {
        currentPassword: passwordForm.currentPassword.trim(),
        newPassword: passwordForm.newPassword.trim(),
      });

      ShowToast("Password changed successfully. Please login again.", Severity.SUCCESS);

      setChangePasswordOpen(false);

      // reset
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordErrors({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordTouched({ currentPassword: false, newPassword: false, confirmPassword: false });
      setShowPasswords({ current: false, new: false, confirm: false });

      setTimeout(() => {
        logout();
        navigate("/login");
      }, 1000);
    } catch (err) {
      console.error("change-password:", err);
      ShowToast(err?.response?.data?.message || "Failed to change password", Severity.ERROR);
    } finally {
      stopActionLoading();
    }
  };

  const handleLogout = () => {
    logout();
    ShowToast("Logout successful", Severity.SUCCESS);
    navigate("/login");
  };

  // ----------------------------
  // ✅ FILTER BIDS
  // ----------------------------
  const filteredBids = bids.filter((bid) => {
    const matchesSearch = (bid.title || "").toLowerCase().includes(search.toLowerCase());
    const bidDate = bid.createdAt ? new Date(bid.createdAt) : null;

    const matchesFromDate = fromDate ? bidDate && bidDate >= new Date(fromDate) : true;
    const matchesToDate = toDate ? bidDate && bidDate <= new Date(toDate + "T23:59:59") : true;

    return matchesSearch && matchesFromDate && matchesToDate;
  });

  // ----------------------------
  // ✅ GRID COLUMNS
  // ----------------------------
  const bidColumns = [
    {
      field: "sno",
      headerName: "S.No.",
      width: 80,
      sortable: false,
      renderCell: (params) => params.api.getRowIndexRelativeToVisibleRows(params.id) + 1,
    },
    { field: "title", headerName: "Title", flex: 1, minWidth: 160 },
    { field: "url", headerName: "Url", flex: 2, minWidth: 350 },
    {
      field: "image",
      headerName: "Image",
      width: 110,
      renderCell: (params) => (
        <img
          src={params.value}
          alt="bid"
          style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 6 }}
        />
      ),
    },
    {
      field: "createdAt",
      headerName: "Created At",
      minWidth: 140,
      flex: 1,
      renderCell: (params) => (params?.row?.createdAt ? params.row.createdAt.split("T")[0] : "-"),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 110,
      sortable: false,
      renderCell: (params) => (
        <IconButton
          color="error"
          disabled={loading.action}
          onClick={() => deleteBid(params.row._id)}
        >
          <DeleteIcon />
        </IconButton>
      ),
    },
  ];

  // ----------------------------
  // ✅ SIDEBAR DRAWER UI
  // ----------------------------
  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 2 }}>
        <Avatar sx={{ bgcolor: "primary.main", width: 40, height: 40 }}>
          {(auth?.name || "U").charAt(0).toUpperCase()}
        </Avatar>

        {(sidebarOpen || isMobile) && (
          <Box>
            <Typography variant="subtitle1" fontWeight={600}>
              {auth?.name || "User"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {auth?.role || "User"}
            </Typography>
          </Box>
        )}
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.04)" }} />

      <List>
        <ListItem disablePadding>
          <ListItemButton selected>
            <Tooltip title={sidebarOpen ? "" : "Bids"} placement="right">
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

            {(sidebarOpen || isMobile) && <ListItemText primary="Bids" />}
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
              User
            </Typography>

            {/* ✅ on mobile hide long text */}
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
                {auth?.role.charAt(0).toUpperCase() + auth?.role.slice(1) || "User"} Profile: {auth?.name || "User"}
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
            p: { xs: 1, sm: 2, md: 3 }, // ✅ responsive padding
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
              {/* Header + Filters */}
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
                <Typography variant="h5">Bids List</Typography>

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

                  <TextField
                    size="small"
                    type="date"
                    label="From"
                    InputLabelProps={{ shrink: true }}
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    sx={{ width: { xs: "100%", sm: 160 } }}
                  />

                  <TextField
                    size="small"
                    type="date"
                    label="To"
                    InputLabelProps={{ shrink: true }}
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    sx={{ width: { xs: "100%", sm: 160 } }}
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

              {/* ✅ DataGrid Responsive Wrapper */}
              <Box sx={{ width: "100%", overflowX: "auto" }}>
                <Box sx={{ minWidth: 900, height: 700 }}>
                  <DataGrid
                    rows={filteredBids}
                    columns={bidColumns}
                    getRowId={(row) => row._id}
                    loading={loading.bids}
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
                onChange={(e) => {
                  const updated = { ...passwordForm, currentPassword: e.target.value };
                  setPasswordForm(updated);
                  setPasswordErrors(validatePasswordForm(updated));
                }}
                onBlur={() => {
                  setPasswordTouched((t) => ({ ...t, currentPassword: true }));
                  setPasswordErrors(validatePasswordForm(passwordForm));
                }}
                error={passwordTouched.currentPassword && Boolean(passwordErrors.currentPassword)}
                helperText={passwordTouched.currentPassword ? passwordErrors.currentPassword : ""}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        edge="end"
                        onClick={() => setShowPasswords((s) => ({ ...s, current: !s.current }))}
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
                onChange={(e) => {
                  const updated = { ...passwordForm, newPassword: e.target.value };
                  setPasswordForm(updated);
                  setPasswordErrors(validatePasswordForm(updated));
                }}
                onBlur={() => {
                  setPasswordTouched((t) => ({ ...t, newPassword: true }));
                  setPasswordErrors(validatePasswordForm(passwordForm));
                }}
                error={passwordTouched.newPassword && Boolean(passwordErrors.newPassword)}
                helperText={
                  passwordTouched.newPassword
                    ? passwordErrors.newPassword || "Min 8 + Upper + Lower + Number + Special"
                    : "Min 8 + Upper + Lower + Number + Special"
                }
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton edge="end" onClick={() => setShowPasswords((s) => ({ ...s, new: !s.new }))}>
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
                onChange={(e) => {
                  const updated = { ...passwordForm, confirmPassword: e.target.value };
                  setPasswordForm(updated);
                  setPasswordErrors(validatePasswordForm(updated));
                }}
                onBlur={() => {
                  setPasswordTouched((t) => ({ ...t, confirmPassword: true }));
                  setPasswordErrors(validatePasswordForm(passwordForm));
                }}
                error={passwordTouched.confirmPassword && Boolean(passwordErrors.confirmPassword)}
                helperText={passwordTouched.confirmPassword ? passwordErrors.confirmPassword : ""}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton edge="end" onClick={() => setShowPasswords((s) => ({ ...s, confirm: !s.confirm }))}>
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
              disabled={loading.action || !isPasswordFormValid}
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

        {/* ✅ Create Bid Dialog */}
        <Dialog open={createOpen} onClose={() => setCreateOpen(false)} fullWidth maxWidth="sm">
          <DialogTitle>Create Bid</DialogTitle>

          <form onSubmit={createBid}>
            <DialogContent dividers>
              <Stack spacing={2}>
                <TextField
                  required
                  label="Bid Title"
                  value={bidForm.title}
                  onChange={(e) => {
                    const updated = { ...bidForm, title: e.target.value };
                    setBidForm(updated);
                    setBidErrors(validateBidForm(updated));
                  }}
                  onBlur={() => {
                    setBidTouched((t) => ({ ...t, title: true }));
                    setBidErrors(validateBidForm(bidForm));
                  }}
                  fullWidth
                  error={bidTouched.title && Boolean(bidErrors.title)}
                  helperText={bidTouched.title ? bidErrors.title : ""}
                />

                <TextField
                  required
                  label="URL"
                  type="url"
                  value={bidForm.url}
                  onChange={(e) => {
                    const updated = { ...bidForm, url: e.target.value };
                    setBidForm(updated);
                    setBidErrors(validateBidForm(updated));
                  }}
                  onBlur={() => {
                    setBidTouched((t) => ({ ...t, url: true }));
                    setBidErrors(validateBidForm(bidForm));
                  }}
                  fullWidth
                  placeholder="https://example.com"
                  error={bidTouched.url && Boolean(bidErrors.url)}
                  helperText={bidTouched.url ? bidErrors.url : ""}
                />

                <TextField
                  required
                  type="file"
                  label="Bid Image"
                  inputProps={{ accept: "image/*" }}
                  InputLabelProps={{ shrink: true }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    if (!file.type.startsWith("image/")) {
                      ShowToast("Only image files allowed", Severity.ERROR);
                      return;
                    }

                    const updated = { ...bidForm, image: file };
                    setBidForm(updated);
                    setBidErrors(validateBidForm(updated));
                    setBidTouched((t) => ({ ...t, image: true }));
                    setImagePreview(URL.createObjectURL(file));
                  }}
                  fullWidth
                  error={bidTouched.image && Boolean(bidErrors.image)}
                  helperText={bidTouched.image ? bidErrors.image : ""}
                />

                {imagePreview && (
                  <Box>
                    <Typography variant="caption">Image Preview</Typography>
                    <img
                      src={imagePreview}
                      alt="preview"
                      style={{
                        width: 120,
                        height: 120,
                        objectFit: "cover",
                        borderRadius: 8,
                        marginTop: 8,
                      }}
                    />
                  </Box>
                )}
              </Stack>
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={loading.action || !isBidFormValid}>
                Create Bid
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Box>
    </ThemeProvider>
  );
}
