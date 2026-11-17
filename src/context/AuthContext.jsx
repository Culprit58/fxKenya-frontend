import React, { createContext, useContext, useState, useEffect } from "react";
import API from "../services/api";

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("fxke_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("fxke_token") || null;
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && token) {
      localStorage.setItem("fxke_user", JSON.stringify(user));
      localStorage.setItem("fxke_token", token);
    } else {
      localStorage.removeItem("fxke_user");
      localStorage.removeItem("fxke_token");
    }
  }, [user, token]);

  // Step 1: Register and trigger backend OTP generation
  const register = async (formData) => {
    setLoading(true);
    try {
      const birthYear = new Date(formData.dateOfBirth).getFullYear();
      const currentYear = new Date().getFullYear();
      if (currentYear - birthYear < 18) {
        setLoading(false);
        return {
          success: false,
          message: "You must be at least 18 years old to trade on FX Kenya.",
        };
      }

      const data = await API.post("/auth/register", formData);
      setLoading(false);

      return {
        success: true,
        requiresOtp: true,
        email: formData.email,
        message: data.message || "Registration initiated.",
      };
    } catch (error) {
      setLoading(false);
      return {
        success: false,
        message: error.message || "Network error connecting to Flask backend.",
      };
    }
  };

  // Step 2: Verify registration OTP code, finalize account creation, and receive auth token
  const verifyOtp = async (email, otp) => {
    setLoading(true);
    try {
      const data = await API.post("/auth/verify-otp", { email, otp });
      setLoading(false);

      if (data.success && data.token) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem("fxke_token", data.token);
        localStorage.setItem("fxke_user", JSON.stringify(data.user));
        return {
          success: true,
          message: data.message || "Account verified successfully.",
        };
      }

      return {
        success: false,
        message: data.message || "OTP verification failed.",
      };
    } catch (error) {
      setLoading(false);
      return {
        success: false,
        message: error.message || "OTP verification failed.",
      };
    }
  };

  // Step 1 (Login): Authenticate credentials and trigger 2FA OTP
  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await API.post("/auth/login", { email, password });
      setLoading(false);

      if (data.success && data.requiresOtp) {
        return {
          success: true,
          requiresOtp: true,
          email: data.email || email,
          message: data.message,
        };
      }

      if (data.success && data.token) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem("fxke_token", data.token);
        localStorage.setItem("fxke_user", JSON.stringify(data.user));
        return { success: true, requiresOtp: false };
      }

      return {
        success: false,
        message: data.message || "Unexpected response from server.",
      };
    } catch (error) {
      setLoading(false);
      return {
        success: false,
        message: error.message || "Invalid email or password.",
      };
    }
  };

  // Step 2 (Login): Verify 2FA Login OTP code and establish session
  const verifyLoginOtp = async (email, otp) => {
    setLoading(true);
    try {
      const data = await API.post("/auth/verify-login-otp", { email, otp });
      setLoading(false);

      if (data.success && data.token) {
        setUser(data.user);
        setToken(data.token);

        // Directly store the Flask JWT token in localStorage
        localStorage.setItem("fxke_token", data.token);
        localStorage.setItem("fxke_user", JSON.stringify(data.user));

        return {
          success: true,
          message: data.message || "Logged in successfully.",
        };
      }

      return {
        success: false,
        message: data.message || "OTP verification failed.",
      };
    } catch (error) {
      setLoading(false);
      return {
        success: false,
        message: error.message || "OTP verification failed.",
      };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("fxke_user");
    localStorage.removeItem("fxke_token");
  };

  const updateProfile = async (updateData) => {
    if (!user || !token) return;
    try {
      const data = await API.put("/users/profile", updateData);
      if (data.success) {
        setUser(data.user);
      }
    } catch (error) {
      console.error("Failed to update profile:", error.message);
    }
  };

  const submitKYC = async () => {
    if (!user) return { success: false, message: "Not authenticated" };
    setUser((prev) => (prev ? { ...prev, kycStatus: "pending" } : null));
    return {
      success: true,
      message:
        "KYC documents submitted to compliance. Verification is processing.",
    };
  };

  const toggleTwoFactor = () => {
    if (!user) return;
    setUser((prev) =>
      prev ? { ...prev, twoFactorEnabled: !prev.twoFactorEnabled } : null,
    );
  };

  const toggleAdminMode = () => {
    if (!user) return;
    setUser((prev) => (prev ? { ...prev, isAdmin: !prev.isAdmin } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isAdmin: !!user?.isAdmin,
        loading,
        login,
        register,
        verifyOtp,
        verifyLoginOtp,
        logout,
        updateProfile,
        submitKYC,
        toggleTwoFactor,
        toggleAdminMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};