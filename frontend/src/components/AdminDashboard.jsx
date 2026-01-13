// src/components/AdminDashboard.jsx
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
import DeleteIcon from "@mui/icons-material/Delete";

import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import LockIcon from "@mui/icons-material/Lock";

import { Severity, ShowToast } from "../helper/toast";
import { DataGrid } from "@mui/x-data-grid";

import InputAdornment from "@mui/material/InputAdornment";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

const drawerWidth = 240;

export default function AdminDashboard() {
  const navigate = useNavigate();
  const auth = getAuth() || {};

  // ✅ Responsive
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("md"));

  // ✅ Sidebar collapse
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [logoutOpen, setLogoutOpen] = useState(false);

  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState({ admins: false, action: false });

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const [search, setSearch] = useState("");

  // ✅ bids
  const [bidsOpen, setBidsOpen] = useState(false);
  const [userBids, setUserBids] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [bidsLoading, setBidsLoading] = useState(false);

  const [openCreateBid, setOpenCreateBid] = useState(false);
  const [imagePreview, setImagePreview] = useState("");

  
  const urlRegex = /^https?:\/\/([a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*)?(:\d+)?(\/.*)?$/;


  // ✅ Profile menu
  const [anchorEl, setAnchorEl] = useState(null);
  const openProfileMenu = Boolean(anchorEl);

  // ✅ Change Password dialog
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // ✅ show/hide passwords
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
    createUser: false,
  });

  // ✅ Change password realtime validation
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

  // ✅ Create user realtime validation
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

  // ✅ Create bid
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

  const startActionLoading = () => setLoading((s) => ({ ...s, action: true }));
  const stopActionLoading = () => setLoading((s) => ({ ...s, action: false }));

  // ✅ Local theme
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

  // ------------------------
  // ✅ Sidebar toggle
  // ------------------------
  const toggleDrawer = () => setSidebarOpen((prev) => !prev);

  // ------------------------
  // ✅ Profile menu
  // ------------------------
  const handleProfileClick = (event) => setAnchorEl(event.currentTarget);
  const handleProfileClose = () => setAnchorEl(null);

  // ------------------------
  // ✅ VALIDATION HELPERS
  // ------------------------
  const validateEmail = (email) => {
    if (!email) return "Email is required";
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!re.test(email)) return "Enter a valid email address";
    return "";
  };

  const validateCreateUserPassword = (password) => {
    if (!password) return "Password is required";
    if (password.length < 8) return "Password must be at least 8 characters";

    const upper = /[A-Z]/;
    const lower = /[a-z]/;
    const number = /[0-9]/;
    const special = /[^A-Za-z0-9]/;

    if (!upper.test(password)) return "Must include at least 1 uppercase letter";
    if (!lower.test(password)) return "Must include at least 1 lowercase letter";
    if (!number.test(password)) return "Must include at least 1 number";
    if (!special.test(password)) return "Must include at least 1 special character";

    return "";
  };

  const validateCreateUserForm = (f) => {
    const errors = { name: "", email: "", password: "" };

    if (!f.name?.trim()) errors.name = "Name is required";
    errors.email = validateEmail(f.email?.trim());
    errors.password = validateCreateUserPassword(f.password?.trim());

    return errors;
  };

  const isCreateUserValid = useMemo(() => {
    const errs = validateCreateUserForm(form);
    return !errs.name && !errs.email && !errs.password;
  }, [form]);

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

  // ✅ Bid validation
  const validateBidForm = (b) => {
    const errors = { title: "", url: "", image: "" };

    if (!b.title?.trim()) errors.title = "Title is required";

    if (!b.url?.trim()) errors.url = "URL is required";
    else if (!urlRegex.test(b.url)) errors.url = "Invalid URL format (https://example.com)";

    if (!b.image) errors.image = "Image is required";

    return errors;
  };

  const isBidFormValid = useMemo(() => {
    const errs = validateBidForm(bidForm);
    return !errs.title && !errs.url && !errs.image;
  }, [bidForm]);

  // ------------------------
  // ✅ API CALLS
  // ------------------------
  const fetchAdmins = async () => {
    setLoading((s) => ({ ...s, admins: true }));
    try {
      const { data } = await API.get("/users/users");
      setAdmins(data.users || []);
    } catch (err) {
      console.error("fetchAdmins:", err);
      ShowToast(err?.response?.data?.message || "Failed to fetch users", Severity.ERROR);
    } finally {
      setLoading((s) => ({ ...s, admins: false }));
    }
  };

  useEffect(() => {
    fetchAdmins();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchUserBids = async (user) => {
    try {
      setSelectedUser(user);
      setBidsOpen(true);
      setBidsLoading(true);

      const res = await API.get("/bids/my", {
        params: { userId: user._id },
      });

      setUserBids(res.data.bids || []);
    } catch (err) {
      console.error("fetchUserBids:", err);
      ShowToast(err?.response?.data?.message || "Failed to fetch user bids", Severity.ERROR);
    } finally {
      setBidsLoading(false);
    }
  };

  // ------------------------
  // ✅ ACTIONS
  // ------------------------
  const createUser = async (e) => {
    e.preventDefault();
    if (loading.action) return;

    setCreateTouched({ name: true, email: true, password: true });

    const errs = validateCreateUserForm(form);
    setCreateErrors(errs);

    if (errs.name || errs.email || errs.password) {
      ShowToast("Please fix the form errors", Severity.ERROR);
      return;
    }

    try {
      startActionLoading();

      await API.post("/users/create-user", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password.trim(),
      });

      ShowToast("User created successfully", Severity.SUCCESS);

      setForm({ name: "", email: "", password: "" });
      setCreateErrors({ name: "", email: "", password: "" });
      setCreateTouched({ name: false, email: false, password: false });

      setShowPasswords((s) => ({ ...s, createUser: false }));
      setCreateOpen(false);

      fetchAdmins();
    } catch (err) {
      console.error("create-user:", err);
      ShowToast(err?.response?.data?.message || "Failed to create user", Severity.ERROR);
    } finally {
      stopActionLoading();
    }
  };

  const toggleUserStatus = async (userId, isActive) => {
    if (loading.action) return;
    try {
      startActionLoading();
      await API.patch(`/users/user/${userId}/status`, { isActive });

      ShowToast(
        isActive ? "User activated successfully" : "User deactivated successfully",
        Severity.SUCCESS
      );

      fetchAdmins();
    } catch (err) {
      console.error("toggleUserStatus:", err);
      ShowToast(err?.response?.data?.message || "Failed to update user status", Severity.ERROR);
    } finally {
      stopActionLoading();
    }
  };

  const deleteUser = async (userId) => {
    const confirmed = window.confirm("Are you sure you want to delete this user?");
    if (!confirmed) return;

    try {
      startActionLoading();

      await API.delete(`/users/user/${userId}`);
      ShowToast("User deleted successfully", Severity.SUCCESS);

      fetchAdmins();

      if (selectedUser?._id === userId) {
        setUserBids([]);
        setSelectedUser(null);
        setBidsOpen(false);
      }
    } catch (err) {
      console.error("deleteUser:", err);
      ShowToast(err?.response?.data?.message || "Failed to delete user", Severity.ERROR);
    } finally {
      stopActionLoading();
    }
  };

  const deleteBid = async (bidId) => {
    if (loading.action) return;
    try {
      startActionLoading();

      await API.delete(`/bids/delete/${bidId}`);
      ShowToast("Bid deleted successfully", Severity.SUCCESS);

      setUserBids((prev) => prev.filter((bid) => bid._id !== bidId));
    } catch (err) {
      console.error("deleteBid:", err);
      ShowToast(err?.response?.data?.message || "Failed to delete bid", Severity.ERROR);
    } finally {
      stopActionLoading();
    }
  };

  const createBid = async (e) => {
    e.preventDefault();
    if (loading.action) return;

    setBidTouched({ title: true, url: true, image: true });
    const errs = validateBidForm(bidForm);
    setBidErrors(errs);

    if (errs.title || errs.url || errs.image) {
      ShowToast("Please fix the bid form errors", Severity.ERROR);
      return;
    }

    if (!selectedUser?._id) {
      ShowToast("User not selected", Severity.ERROR);
      return;
    }

    try {
      startActionLoading();

      const formData = new FormData();
      formData.append("title", bidForm.title.trim());
      formData.append("url", bidForm.url.trim());
      formData.append("image", bidForm.image);
      formData.append("userId", selectedUser._id);

      const res = await API.post("/bids/create", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setUserBids((prev) => [res.data.bid, ...prev]);

      setBidForm({ title: "", url: "", image: null });
      setBidErrors({ title: "", url: "", image: "" });
      setBidTouched({ title: false, url: false, image: false });

      setImagePreview("");
      setOpenCreateBid(false);

      ShowToast("Bid created successfully", Severity.SUCCESS);
    } catch (err) {
      console.error("createBid:", err);
      ShowToast(err?.response?.data?.message || "Failed to create bid", Severity.ERROR);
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
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordErrors({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordTouched({ currentPassword: false, newPassword: false, confirmPassword: false });

      setShowPasswords((s) => ({ ...s, current: false, new: false, confirm: false }));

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

  // ------------------------
  // ✅ TABLE COLUMNS
  // ------------------------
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
      headerName: "User",
      flex: 1,
      minWidth: 220,
      renderCell: (params) => {
        const name = params.value || "User";
        return (
          <Box
            sx={{ display: "flex", alignItems: "center", gap: 1.5, cursor: "pointer" }}
            onClick={() => fetchUserBids(params.row)}
          >
            <Avatar sx={{ bgcolor: "primary.main", width: 36, height: 36 }}>
              {name.charAt(0).toUpperCase()}
            </Avatar>
            <Typography fontWeight={500} color="white">
              {name}
            </Typography>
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
          disabled={loading.action}
          onChange={(e) => toggleUserStatus(params.row._id, e.target.checked)}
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
          disabled={loading.action}
          onClick={() => deleteUser(params.row._id)}
        >
          <DeleteIcon />
        </IconButton>
      ),
    },
  ];

  const bidColumns = [
    {
      field: "sno",
      headerName: "S.No.",
      width: 80,
      sortable: false,
      renderCell: (params) => params.api.getRowIndexRelativeToVisibleRows(params.id) + 1,
    },
    { field: "title", headerName: "Title", flex: 1, minWidth: 180 },
    { field: "url", headerName: "Url", flex: 2, minWidth: 400 },
    {
      field: "image",
      headerName: "Image",
      width: 120,
      renderCell: (params) => (
        <img
          src={params.value}
          alt="bid"
          style={{ width: 50, height: 50, objectFit: "cover", borderRadius: 6 }}
        />
      ),
    },
    {
      field: "createdAt",
      headerName: "Created At",
      minWidth: 160,
      flex: 1,
      renderCell: (params) =>
        params?.row?.createdAt ? params.row.createdAt.split("T")[0] : "-",
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 120,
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

  // ------------------------
  // ✅ DRAWER UI
  // ------------------------
  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 2 }}>
        <Avatar sx={{ bgcolor: "primary.main", width: 40, height: 40 }}>
          {(auth?.name || "A").charAt(0).toUpperCase()}
        </Avatar>

        {(sidebarOpen || isMobile) && (
          <Box>
            <Typography variant="subtitle1" fontWeight={600}>
              {auth?.name || "Admin"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {auth?.role || "admin"}
            </Typography>
          </Box>
        )}
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.04)" }} />

      <List sx={{ py: 1 }}>
        <ListItem disablePadding>
          <ListItemButton selected>
            <Tooltip title={sidebarOpen ? "" : "Users"} placement="right">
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
            {(sidebarOpen || isMobile) && <ListItemText primary="Users" />}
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

  // ------------------------
  // ✅ JSX
  // ------------------------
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
              Admin
            </Typography>

            {/* ✅ Mobile: icon only */}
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
                {auth?.role.charAt(0).toUpperCase() + auth?.role.slice(1)  || "Admin"} Profile: {auth?.name || "User"}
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
                <Typography variant="h5">User Management</Typography>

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
              disabled={loading.action || !isPasswordFormValid}
              onClick={handleChangePassword}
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

        {/* ✅ Create User Dialog */}
        <Dialog
          open={createOpen}
          onClose={() => {
            setCreateOpen(false);
            setShowPasswords((s) => ({ ...s, createUser: false }));
          }}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle>Create User</DialogTitle>

          <form onSubmit={createUser}>
            <DialogContent dividers>
              <Stack spacing={2}>
                <TextField
                  required
                  label="Name"
                  value={form.name}
                  onChange={(e) => {
                    const updated = { ...form, name: e.target.value };
                    setForm(updated);
                    setCreateErrors(validateCreateUserForm(updated));
                  }}
                  onBlur={() => {
                    setCreateTouched((t) => ({ ...t, name: true }));
                    setCreateErrors(validateCreateUserForm(form));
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
                    setCreateErrors(validateCreateUserForm(updated));
                  }}
                  onBlur={() => {
                    setCreateTouched((t) => ({ ...t, email: true }));
                    setCreateErrors(validateCreateUserForm(form));
                  }}
                  fullWidth
                  error={createTouched.email && Boolean(createErrors.email)}
                  helperText={createTouched.email ? createErrors.email : ""}
                />

                <TextField
                  required
                  label="Password"
                  type={showPasswords.createUser ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => {
                    const updated = { ...form, password: e.target.value };
                    setForm(updated);
                    setCreateErrors(validateCreateUserForm(updated));
                  }}
                  onBlur={() => {
                    setCreateTouched((t) => ({ ...t, password: true }));
                    setCreateErrors(validateCreateUserForm(form));
                  }}
                  fullWidth
                  error={createTouched.password && Boolean(createErrors.password)}
                  helperText={
                    createTouched.password
                      ? createErrors.password || "Min 8 + Upper + Lower + Number + Special"
                      : "Min 8 + Upper + Lower + Number + Special"
                  }
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          edge="end"
                          onClick={() =>
                            setShowPasswords((s) => ({
                              ...s,
                              createUser: !s.createUser,
                            }))
                          }
                        >
                          {showPasswords.createUser ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Stack>
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={loading.action || !isCreateUserValid}>
                Create User
              </Button>
            </DialogActions>
          </form>
        </Dialog>

        {/* ✅ Bids Dialog */}
        <Dialog open={bidsOpen} onClose={() => setBidsOpen(false)} fullWidth maxWidth="lg">
          <DialogTitle sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1, alignItems: { sm: "center" }, justifyContent: "space-between" }}>
            <Typography variant="h6">Bids of {selectedUser?.name || "User"}</Typography>

            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenCreateBid(true)}>
              Create Bid
            </Button>
          </DialogTitle>

          <DialogContent dividers>
            <Box sx={{ width: "100%", overflowX: "auto" }}>
              <Box sx={{ minWidth: 900, height: 500 }}>
                <DataGrid
                  rows={userBids}
                  columns={bidColumns}
                  getRowId={(row) => row._id}
                  loading={bidsLoading}
                  pageSizeOptions={[10, 20, 30]}
                  initialState={{
                    pagination: {
                      paginationModel: { pageSize: 10, page: 0 },
                    },
                  }}
                  sx={{
                    border: "none",
                    ".MuiDataGrid-columnHeaders": { bgcolor: "rgba(255,255,255,0.03)" },
                  }}
                />
              </Box>
            </Box>
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setBidsOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* ✅ Create Bid Dialog */}
        <Dialog
          open={openCreateBid}
          onClose={() => {
            setOpenCreateBid(false);
            setBidForm({ title: "", url: "", image: null });
            setBidErrors({ title: "", url: "", image: "" });
            setBidTouched({ title: false, url: false, image: false });
            setImagePreview("");
          }}
          fullWidth
          maxWidth="sm"
        >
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
              <Button onClick={() => setOpenCreateBid(false)}>Cancel</Button>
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
