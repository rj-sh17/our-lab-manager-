import { createContext, useContext, useReducer, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const AuthContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case "LOGIN_START":
      return { ...state, loading: true, error: null };
    case "LOGIN_SUCCESS":
      return {
        ...state,
        loading: false,
        user: action.payload.user,
        token: action.payload.token,
        error: null,
      };
    case "LOGIN_FAILURE":
      return {
        ...state,
        loading: false,
        user: null,
        token: null,
        error: action.payload,
      };
    case "LOGOUT":
      return {
        ...state,
        user: null,
        token: null,
        loading: false,
        error: null,
      };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    default:
      return state;
  }
};

const initialState = {
  user: null,
  token: localStorage.getItem("token"),
  loading: true,
  error: null,
};

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    if (state.token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${state.token}`;
      // Verify token and get user info
      verifyToken();
    } else {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, []);

  const verifyToken = async () => {
    try {
      const response = await axios.get("/api/vendor/profile");
      dispatch({
        type: "LOGIN_SUCCESS",
        payload: {
          user: { ...response.data.data, role: "vendor" },
          token: state.token,
        },
      });
    } catch (error) {
      try {
        const response = await axios.get(
          import.meta.env.VITE_API_URL + "/api/admin/dashboard",
        );
        dispatch({
          type: "LOGIN_SUCCESS",
          payload: {
            user: { ...response.data.data, role: "admin" },
            token: state.token,
          },
        });
      } catch (adminError) {
        logout();
      }
    }
  };

  const login = async (credentials, userType = "vendor") => {
    dispatch({ type: "LOGIN_START" });

    try {
      const endpoint =
        import.meta.env.VITE_API_URL +
        (userType === "admin" ? "/api/admin/login" : "/api/vendor/login");
      const response = await axios.post(endpoint, credentials);

      const { user, accessToken, refreshToken } = response.data.data;

      localStorage.setItem("token", accessToken);
      localStorage.setItem("refreshToken", refreshToken);

      axios.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;

      dispatch({
        type: "LOGIN_SUCCESS",
        payload: {
          user: { ...user, role: userType },
          token: accessToken,
        },
      });

      toast.success(
        `${userType === "admin" ? "Admin" : "Vendor"} login successful`,
      );
      return true;
    } catch (error) {
      const message = error.response?.data?.message || "Login failed";
      dispatch({ type: "LOGIN_FAILURE", payload: message });
      toast.error(message);
      return false;
    }
  };

  const register = async (vendorData) => {
    dispatch({ type: "LOGIN_START" });

    try {
      const response = await axios.post(
        import.meta.env.VITE_API_URL + "/api/vendor/register",
        vendorData,
      );

      const { user, accessToken, refreshToken } = response.data.data;

      localStorage.setItem("token", accessToken);
      localStorage.setItem("refreshToken", refreshToken);

      axios.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;

      dispatch({
        type: "LOGIN_SUCCESS",
        payload: {
          user: { ...user, role: "vendor" },
          token: accessToken,
        },
      });

      toast.success("Registration successful! Please wait for admin approval.");
      return true;
    } catch (error) {
      const message = error.response?.data?.message || "Registration failed";
      dispatch({ type: "LOGIN_FAILURE", payload: message });
      toast.error(message);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    delete axios.defaults.headers.common["Authorization"];
    dispatch({ type: "LOGOUT" });
    toast.success("Logged out successfully");
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    dispatch,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
