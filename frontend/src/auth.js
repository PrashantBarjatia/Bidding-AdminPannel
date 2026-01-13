// auth.js
const TOKEN_KEY = "auth_token";
const ROLE_KEY = "auth_role";
const NAME_KEY = "auth_name";
const ID_KEY = "auth_id";

export const saveAuth = ({ token, role, name, id }) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (role) localStorage.setItem(ROLE_KEY, role);
    if (name) localStorage.setItem(NAME_KEY, name);
    if (id) localStorage.setItem(ID_KEY, id);
  } catch (err) {
    console.warn("Could not save auth:", err);
  }
};

export const getAuth = () => ({
  token: localStorage.getItem(TOKEN_KEY),
  role: localStorage.getItem(ROLE_KEY),
  name: localStorage.getItem(NAME_KEY),
  id: localStorage.getItem(ID_KEY),
});

export const isLoggedIn = () => !!localStorage.getItem(TOKEN_KEY);

export const logout = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(NAME_KEY);
  localStorage.removeItem(ID_KEY);
  // optional: delete axios header if you use it
  // delete API.defaults.headers.common['Authorization'];
};

// === Add this to restore the old API ===
export const getRole = () => localStorage.getItem(ROLE_KEY);
