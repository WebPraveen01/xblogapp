import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { signInWithPopup } from "firebase/auth";

import { loginUser, googleLogin } from "../features/auth/authSlice";
import { auth, googleProvider } from "../firebase";

import "./Login.css";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Normal email/password login
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await dispatch(
        loginUser({
          email: formData.email.trim(),
          password: formData.password,
        })
      ).unwrap();

      navigate("/");
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  // Google login
  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      setGoogleError("");

      // Authenticate user with Google through Firebase
      const result = await signInWithPopup(auth, googleProvider);

      // Get Firebase ID token
      const idToken = await result.user.getIdToken();

      // Send Firebase token to our backend through Redux
      await dispatch(googleLogin(idToken)).unwrap();

      // Redirect after successful authentication
      navigate("/");
    } catch (error) {
      console.error("Google login failed:", error);

      if (typeof error === "string") {
        setGoogleError(error);
      } else if (error?.code === "auth/popup-closed-by-user") {
        setGoogleError("Google sign-in was cancelled.");
      } else if (error?.code === "auth/unauthorized-domain") {
        setGoogleError(
          "This domain is not authorized for Google sign-in."
        );
      } else {
        setGoogleError(error.message || "Google login failed");
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <main className="login-container">
      <div className="login-card">
        <h1>Login</h1>

        <form onSubmit={handleSubmit}>
          <div className="login-form-group">
            <label htmlFor="email">Email</label>

            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="login-form-group">
            <label htmlFor="password">Password</label>

            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {error && (
            <p className="login-error">{error}</p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading || googleLoading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <button
            type="button"
            className="google-login-button"
            onClick={handleGoogleLogin}
            disabled={loading || googleLoading}
          >
            {googleLoading
              ? "Signing in with Google..."
              : "Login with Google"}
          </button>

          {googleError && (
            <p className="login-error">{googleError}</p>
          )}
        </form>
      </div>
    </main>
  );
};

export default Login;