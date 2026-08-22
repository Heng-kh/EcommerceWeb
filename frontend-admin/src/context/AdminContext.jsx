import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  createProduct,
  deleteProduct,
  fetchAdminOrders,
  fetchAdminProducts,
  fetchAdminSiteMedia,
  isApiEnabled,
  loginAdmin,
  updateOrderStatus,
  updateProduct,
  uploadProductImage,
  uploadSiteMediaImage,
  updateSiteMediaMeta,
} from "../api/client";

const AdminContext = createContext(null);

const TOKEN_KEY = "steavkicks_admin_token";
const USER_KEY = "steavkicks_admin_user";

export function AdminProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [mediaItems, setMediaItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const isAuthenticated = Boolean(user?.is_admin && token);

  const clearAlerts = useCallback(() => {
    setMessage("");
    setError("");
  }, []);

  const setSuccess = useCallback((text) => {
    setMessage(text);
    setError("");
  }, []);

  const setFailure = useCallback((text) => {
    setError(text);
    setMessage("");
  }, []);

  const login = async ({ email, password }) => {
    clearAlerts();
    setLoading(true);

    try {
      const session = await loginAdmin({ email, password });
      setUser(session.user);
      setToken(session.token);
      localStorage.setItem(USER_KEY, JSON.stringify(session.user));
      localStorage.setItem(TOKEN_KEY, session.token);
      setSuccess("Welcome back.");
      return true;
    } catch (err) {
      setFailure(err.message || "Login failed.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken("");
    setMediaItems([]);
    setProducts([]);
    setOrders([]);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    clearAlerts();
  };

  const loadDashboardData = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    clearAlerts();

    try {
      const [media, productList, orderList] = await Promise.all([
        fetchAdminSiteMedia(token),
        fetchAdminProducts(token),
        fetchAdminOrders(token),
      ]);
      setMediaItems(media);
      setProducts(productList);
      setOrders(orderList);
    } catch (err) {
      setFailure(err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [token, clearAlerts, setFailure]);

  const refreshProducts = useCallback(async () => {
    if (!token) return;
    const productList = await fetchAdminProducts(token);
    setProducts(productList);
  }, [token]);

  const refreshOrders = useCallback(async () => {
    if (!token) return;
    const orderList = await fetchAdminOrders(token);
    setOrders(orderList);
  }, [token]);

  const uploadProductImageFile = async (file) => {
    if (!token || !file) {
      throw new Error("You must be logged in to upload images.");
    }

    const result = await uploadProductImage(token, file);
    return result.url;
  };

  const addProduct = async (data) => {
    if (!token) return;
    clearAlerts();
    try {
      const product = await createProduct(token, data);
      setProducts((items) => [product, ...items]);
      setSuccess(`"${product.name}" added to catalog.`);
      return product;
    } catch (err) {
      setFailure(err.message || "Failed to add product.");
      throw err;
    }
  };

  const editProduct = async (id, data) => {
    if (!token) return;
    clearAlerts();
    try {
      const product = await updateProduct(token, id, data);
      setProducts((items) => items.map((item) => (item.id === id ? product : item)));
      setSuccess(`"${product.name}" updated.`);
      return product;
    } catch (err) {
      setFailure(err.message || "Failed to update product.");
      throw err;
    }
  };

  const removeProduct = async (id) => {
    if (!token) return;
    clearAlerts();
    try {
      await deleteProduct(token, id);
      setProducts((items) => items.filter((item) => item.id !== id));
      setSuccess("Product removed from catalog.");
    } catch (err) {
      setFailure(err.message || "Failed to delete product.");
      throw err;
    }
  };

  const changeOrderStatus = async (id, status) => {
    if (!token) return;
    clearAlerts();
    try {
      const order = await updateOrderStatus(token, id, status);
      setOrders((items) => items.map((item) => (item.id === id ? order : item)));
      setSuccess(`Order ${order.order_number} marked as ${status}.`);
    } catch (err) {
      setFailure(err.message || "Failed to update order.");
      throw err;
    }
  };

  const uploadMedia = async (key, file) => {
    if (!token || !file) return;
    clearAlerts();
    try {
      const updated = await uploadSiteMediaImage({ token, key, file });
      setMediaItems((items) => items.map((item) => (item.key === key ? updated : item)));
      setSuccess(`${updated.label} image updated.`);
    } catch (err) {
      setFailure(err.message || "Upload failed.");
      throw err;
    }
  };

  const saveMediaImageUrl = async (key, imageUrl) => {
    if (!token) return;
    clearAlerts();
    try {
      const updated = await updateSiteMediaMeta(token, key, { image_url: imageUrl });
      setMediaItems((items) => items.map((item) => (item.key === key ? updated : item)));
      setSuccess(`${updated.label} image URL updated.`);
      return updated;
    } catch (err) {
      setFailure(err.message || "Failed to save image URL.");
      throw err;
    }
  };

  const saveMediaMeta = async (key, data) => {
    if (!token) return;
    clearAlerts();
    try {
      const updated = await updateSiteMediaMeta(token, key, data);
      setMediaItems((items) => items.map((item) => (item.key === key ? updated : item)));
      setSuccess(`${updated.label} details saved.`);
      return updated;
    } catch (err) {
      setFailure(err.message || "Failed to save details.");
      throw err;
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated, loadDashboardData]);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated,
      isApiEnabled: isApiEnabled(),
      mediaItems,
      products,
      orders,
      loading,
      message,
      error,
      login,
      logout,
      loadDashboardData,
      refreshProducts,
      refreshOrders,
      addProduct,
      editProduct,
      removeProduct,
      changeOrderStatus,
      uploadMedia,
      saveMediaMeta,
      saveMediaImageUrl,
      uploadProductImageFile,
      clearAlerts,
    }),
    [
      user,
      token,
      isAuthenticated,
      mediaItems,
      products,
      orders,
      loading,
      message,
      error,
      loadDashboardData,
      refreshProducts,
      refreshOrders,
      clearAlerts,
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within AdminProvider");
  }
  return context;
}
