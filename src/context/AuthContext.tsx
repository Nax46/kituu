import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { authFetch, getApiUrl } from "@/lib/api";
import { normalizeLoginId } from "@/lib/loginIdentifier";

/** Production: uses Node API + MongoDB. Set VITE_USE_AUTH_BACKEND=false only for offline UI work. */
const USE_AUTH_BACKEND = import.meta.env.VITE_USE_AUTH_BACKEND !== "false";

const LOCAL_AUTH_TOKEN = "local_token";
const LOCAL_USER_KEY = "canvas_user";

export interface UserProfile {
  avatar?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  landmark?: string;
}

export interface User {
  id: string;
  _id?: string;
  name: string;
  mobileNumber?: string;
  email?: string;
  role: string;
  username?: string;
  emailVerified?: boolean;
  profile?: UserProfile;
  createdAt?: string;
}

export interface ProfileUpdateData {
  name?: string;
  email?: string;
  profile?: Partial<UserProfile>;
}

export interface SendOtpResult {
  email: string;
  expiresInMinutes: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (loginId: string, password: string, rememberMe?: boolean) => Promise<void>;
  signup: (name: string, mobileNumber: string | undefined, password: string, email?: string, username?: string) => Promise<void>;
  sendOtp: (
    name: string,
    email: string,
    password: string,
    mobileNumber?: string,
    username?: string,
  ) => Promise<SendOtpResult>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  resendOtp: (email: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateProfile: (data: ProfileUpdateData) => Promise<void>;
  requestEmailChange: (newEmail: string) => Promise<{ email: string; newEmail: string; expiresInMinutes: number }>;
  verifyEmailChange: (otp: string) => Promise<void>;
  resendEmailChangeOtp: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalTab: "login" | "signup";
  openAuthModal: (tab?: "login" | "signup") => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

const normalizeUser = (raw: Record<string, unknown>): User => ({
  ...(raw as User),
  id: String(raw?.id || raw?._id || ""),
  profile: (raw?.profile as UserProfile) || {},
});

const persistLocalUser = (user: User, token: string, rememberMe = true) => {
  const storage = rememberMe ? localStorage : sessionStorage;
  const other = rememberMe ? sessionStorage : localStorage;
  storage.setItem("canvas_token", token);
  storage.setItem(LOCAL_USER_KEY, JSON.stringify(user));
  other.removeItem("canvas_token");
  other.removeItem(LOCAL_USER_KEY);
};

const readStoredLocalUser = (): User | null => {
  const raw =
    localStorage.getItem(LOCAL_USER_KEY) || sessionStorage.getItem(LOCAL_USER_KEY);
  if (!raw) return null;
  try {
    return normalizeUser(JSON.parse(raw) as Record<string, unknown>);
  } catch {
    return null;
  }
};

const userFromLoginId = (loginId: string): User => {
  const id = loginId.trim();
  const isEmail = id.includes("@");
  return {
    id: "local_user",
    name: isEmail ? id.split("@")[0] : "OnCanvas User",
    mobileNumber: /^\d{10}$/.test(id) ? id : "9999999999",
    email: isEmail ? id : undefined,
    role: "customer",
  };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<"login" | "signup">("login");

  const openAuthModal = useCallback((tab: "login" | "signup" = "login") => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  }, []);

  const API_URL = getApiUrl();

  const refreshUser = useCallback(async () => {
    const storedToken =
      localStorage.getItem("canvas_token") || sessionStorage.getItem("canvas_token");
    if (!storedToken) return;

    if (!USE_AUTH_BACKEND) {
      const localUser = readStoredLocalUser();
      if (localUser) {
        setUser(localUser);
        setToken(storedToken);
      }
      return;
    }

    try {
      const result = await authFetch("/auth/me");
      setUser(normalizeUser(result.data as Record<string, unknown>));
      setToken(storedToken);
    } catch (error) {
      console.error("Failed to refresh user:", error);
    }
  }, []);

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken =
        localStorage.getItem("canvas_token") || sessionStorage.getItem("canvas_token");
      if (storedToken) {
        if (!USE_AUTH_BACKEND) {
          const localUser = readStoredLocalUser();
          if (localUser) {
            setUser(localUser);
            setToken(storedToken);
          } else {
            localStorage.removeItem("canvas_token");
            sessionStorage.removeItem("canvas_token");
          }
        } else {
          try {
            const res = await fetch(`${API_URL}/auth/me`, {
              headers: {
                Authorization: `Bearer ${storedToken}`,
                "Content-Type": "application/json",
              },
            });

            if (!res.ok) throw new Error(`Server returned ${res.status}`);

            const text = await res.text();
            const result = text ? JSON.parse(text) : {};

            if (result.success) {
              setUser(normalizeUser(result.data));
              setToken(storedToken);
            } else {
              localStorage.removeItem("canvas_token");
              sessionStorage.removeItem("canvas_token");
            }
          } catch (error) {
            console.error("Session restoration failed:", error);
            localStorage.removeItem("canvas_token");
            sessionStorage.removeItem("canvas_token");
          }
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, [API_URL]);

  const login = async (loginId: string, password: string, rememberMe = true) => {
    setIsLoading(true);
    try {
      if (!USE_AUTH_BACKEND) {
        if (!loginId.trim() || !password.trim()) {
          throw new Error("Please enter login ID and password");
        }
        const localUser = userFromLoginId(loginId);
        setUser(localUser);
        setToken(LOCAL_AUTH_TOKEN);
        persistLocalUser(localUser, LOCAL_AUTH_TOKEN, rememberMe);
        setIsAuthModalOpen(false);
        toast.success("Logged in successfully!");
        return;
      }

      const normalizedLoginId = normalizeLoginId(loginId);
      if (!normalizedLoginId) {
        throw new Error("Enter a valid email, username, or 10-digit mobile number");
      }

      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId: normalizedLoginId, password: password.trim() }),
      });

      const text = await res.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch {
        if (res.status === 404) {
          throw new Error("Endpoint not found (404). Is the server running on port 5000?");
        }
        const snippet = text.substring(0, 150).replace(/<[^>]+>/g, "").trim();
        throw new Error(`Server Error (${res.status}): ${snippet || "Internal Server Error"}`);
      }

      if (!result.success) {
        if (result.code === "EMAIL_NOT_VERIFIED" && result.email) {
          window.location.assign(`/verify-otp?email=${encodeURIComponent(result.email)}`);
          return;
        }
        const detail =
          (typeof result.message === "string" && result.message) ||
          (result.code === "USER_NOT_FOUND"
            ? "No account found with this email, username, or mobile number"
            : result.code === "PASSWORD_MISMATCH"
              ? "Password does not match our records"
              : "Login failed");
        throw new Error(detail);
      }

      const { user: userData, token: authToken } = result.data;
      setUser(normalizeUser(userData));
      setToken(authToken);
      if (rememberMe) {
        localStorage.setItem("canvas_token", authToken);
        sessionStorage.removeItem("canvas_token");
      } else {
        sessionStorage.setItem("canvas_token", authToken);
        localStorage.removeItem("canvas_token");
      }

      setIsAuthModalOpen(false);
      toast.success("Logged in successfully!");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Login failed";
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (
    name: string,
    mobileNumber: string | undefined,
    password: string,
    email?: string,
    username?: string,
  ) => {
    setIsLoading(true);
    try {
      const trimmedMobile = mobileNumber?.trim() || "";
      const trimmedEmail = email?.trim() || "";

      if (!USE_AUTH_BACKEND) {
        if (!name.trim() || !password.trim()) {
          throw new Error("Please fill all required fields");
        }
        if (!trimmedMobile && !trimmedEmail) {
          throw new Error("Provide an email address or mobile number");
        }
        const localUser: User = {
          id: "local_user",
          name: name.trim(),
          ...(trimmedMobile ? { mobileNumber: trimmedMobile } : {}),
          email: trimmedEmail || undefined,
          username,
          role: "customer",
        };
        setUser(localUser);
        setToken(LOCAL_AUTH_TOKEN);
        persistLocalUser(localUser, LOCAL_AUTH_TOKEN, true);
        setIsAuthModalOpen(false);
        toast.success("Account created successfully!");
        return;
      }

      const payload: Record<string, string> = {
        name: name.trim(),
        password,
      };
      if (trimmedMobile) payload.mobileNumber = trimmedMobile;
      if (trimmedEmail) payload.email = trimmedEmail;
      if (username?.trim()) payload.username = username.trim();

      const res = await fetch(`${API_URL}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch {
        if (res.status === 404) {
          throw new Error("Endpoint not found (404). Is the server running?");
        }
        const snippet = text.substring(0, 150).replace(/<[^>]+>/g, "").trim();
        throw new Error(`Server Error (${res.status}): ${snippet || "Internal Server Error"}`);
      }

      if (!result.success) {
        throw new Error(result.message || "Signup failed");
      }

      if (result.requiresVerification && result.data?.email) {
        toast.success("Verification code sent to your email");
        window.location.assign(`/verify-otp?email=${encodeURIComponent(result.data.email)}`);
        return;
      }

      const { user: userData, token: authToken } = result.data;
      setUser(normalizeUser(userData));
      setToken(authToken);
      localStorage.setItem("canvas_token", authToken);

      setIsAuthModalOpen(false);
      toast.success("Account created successfully!");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Signup failed";
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (data: ProfileUpdateData) => {
    try {
      if (!USE_AUTH_BACKEND) {
        if (!user) throw new Error("Not logged in");
        const updated: User = {
          ...user,
          name: data.name ?? user.name,
          email: data.email ?? user.email,
          profile: { ...user.profile, ...data.profile },
        };
        setUser(updated);
        const storage = localStorage.getItem("canvas_token") ? localStorage : sessionStorage;
        storage.setItem(LOCAL_USER_KEY, JSON.stringify(updated));
        toast.success("Profile updated successfully!");
        return;
      }

      const result = await authFetch("/auth/profile", {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      setUser(normalizeUser(result.data as Record<string, unknown>));
      toast.success("Profile updated successfully!");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Update failed";
      toast.error(message);
      throw error;
    }
  };

  const requestEmailChange = async (newEmail: string) => {
    const trimmed = newEmail.trim().toLowerCase();
    if (!trimmed) throw new Error("Enter a valid email address");

    if (!USE_AUTH_BACKEND) {
      throw new Error("Email change requires the API server");
    }

    const result = await authFetch("/auth/request-email-change", {
      method: "POST",
      body: JSON.stringify({ newEmail: trimmed }),
    });
    const data = result.data as { email: string; newEmail: string; expiresInMinutes: number };
    toast.success("Verification code sent to your current email");
    return data;
  };

  const verifyEmailChange = async (otp: string) => {
    const result = await authFetch("/auth/verify-email-change", {
      method: "POST",
      body: JSON.stringify({ otp }),
    });
    setUser(normalizeUser(result.data as Record<string, unknown>));
    toast.success("Email updated successfully");
  };

  const resendEmailChangeOtp = async () => {
    await authFetch("/auth/resend-email-change-otp", { method: "POST" });
    toast.success("A new verification code has been sent");
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    const current = currentPassword.trim();
    const next = newPassword.trim();

    if (!current || !next) {
      throw new Error("Please fill in all password fields");
    }
    if (next.length < 8) {
      throw new Error("New password must be at least 8 characters");
    }
    if (current === next) {
      throw new Error("New password must be different from current password");
    }

    try {
      if (!USE_AUTH_BACKEND) {
        toast.success("Password changed successfully!");
        return;
      }

      try {
        await authFetch("/auth/password", {
          method: "PUT",
          body: JSON.stringify({ currentPassword: current, newPassword: next }),
        });
      } catch (putError: unknown) {
        const msg = putError instanceof Error ? putError.message : "";
        if (msg.includes("404") || msg.includes("405")) {
          await authFetch("/auth/change-password", {
            method: "POST",
            body: JSON.stringify({ currentPassword: current, newPassword: next }),
          });
        } else {
          throw putError;
        }
      }
      toast.success("Password changed successfully!");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Password change failed";
      toast.error(message);
      throw error;
    }
  };

  const sendOtp = async (
    name: string,
    email: string,
    password: string,
    mobileNumber?: string,
    username?: string,
  ): Promise<SendOtpResult> => {
    setIsLoading(true);
    try {
      const payload: Record<string, string> = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      };
      if (mobileNumber?.trim()) payload.mobileNumber = mobileNumber.trim();
      if (username?.trim()) payload.username = username.trim().toLowerCase();

      const res = await fetch(`${API_URL}/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch {
        if (res.status === 404) {
          throw new Error("Endpoint not found (404). Is the server running?");
        }
        const snippet = text.substring(0, 150).replace(/<[^>]+>/g, "").trim();
        throw new Error(`Server Error (${res.status}): ${snippet || "Internal Server Error"}`);
      }

      if (!result.success) {
        throw new Error(result.message || "Could not send verification code");
      }

      toast.success("Verification code sent to your email");
      return {
        email: result.data.email,
        expiresInMinutes: result.data.expiresInMinutes ?? 10,
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not send verification code";
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (email: string, otp: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), otp }),
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.message || "Verification failed");

      const { user: userData, token: authToken } = result.data;
      setUser(normalizeUser(userData));
      setToken(authToken);
      localStorage.setItem("canvas_token", authToken);
      setIsAuthModalOpen(false);
      toast.success("Email verified! Welcome to OnCanvas.");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Verification failed";
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async (email: string) => {
    const res = await fetch(`${API_URL}/auth/resend-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });
    const result = await res.json();
    if (!result.success) throw new Error(result.message || "Could not resend code");
    toast.success("A new verification code has been sent");
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("canvas_token");
    sessionStorage.removeItem("canvas_token");
    localStorage.removeItem(LOCAL_USER_KEY);
    sessionStorage.removeItem(LOCAL_USER_KEY);
    toast.success("Logged out successfully");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        sendOtp,
        verifyOtp,
        resendOtp,
        logout,
        refreshUser,
        updateProfile,
        requestEmailChange,
        verifyEmailChange,
        resendEmailChangeOtp,
        changePassword,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalTab,
        openAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
