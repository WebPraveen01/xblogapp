import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { signInWithPopup } from "firebase/auth";

import {
  signupUser,
  googleLogin,
} from "../features/auth/authSlice";

import { auth, googleProvider } from "../firebase";
import "./Signup.css";

const Signup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    avatar: null,
  });

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Handle avatar selection
  const handleAvatarChange = (event) => {
    const file = event.target.files[0];

    setFormData((prevData) => ({
      ...prevData,
      avatar: file || null,
    }));
  };

  // Normal signup
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await dispatch(
        signupUser({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        })
      ).unwrap();

      navigate("/");
    } catch (error) {
      console.error("Signup failed:", error);
    }
  };

  // Google signup
  const handleGoogleSignup = async () => {
    try {
      setGoogleLoading(true);
      setGoogleError("");

      // Open Google authentication popup
      const result = await signInWithPopup(auth, googleProvider);

      // Get Firebase ID token
      const idToken = await result.user.getIdToken();

      // Send token to backend through Redux
      await dispatch(googleLogin(idToken)).unwrap();

      // Redirect after successful authentication
      navigate("/");
    } catch (error) {
      console.error("Google signup failed:", error);

      if (typeof error === "string") {
        setGoogleError(error);
      } else if (error?.code === "auth/popup-closed-by-user") {
        setGoogleError("Google sign-up was cancelled.");
      } else if (error?.code === "auth/unauthorized-domain") {
        setGoogleError(
          "This domain is not authorized for Google sign-in."
        );
      } else {
        setGoogleError(error.message || "Google signup failed");
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <main className="signup-container">
      <div className="signup-card">
        <h1>Sign Up</h1>

        {error && <p className="signup-error">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="signup-form-group">
            <label htmlFor="name">Name</label>

            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="signup-form-group">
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

          <div className="signup-form-group">
            <label htmlFor="password">Password</label>

            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              minLength={6}
              required
            />
          </div>

          <div className="signup-form-group">
            <label htmlFor="avatar">Avatar (optional)</label>

            <input
              type="file"
              id="avatar"
              accept="image/*"
              onChange={handleAvatarChange}
            />
          </div>

          <button
            type="submit"
            className="signup-button"
            disabled={loading || googleLoading}
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>

          <button
            type="button"
            className="google-signup-button"
            onClick={handleGoogleSignup}
            disabled={loading || googleLoading}
          >
            {googleLoading
              ? "Signing up with Google..."
              : "Sign Up with Google"}
          </button>

          {googleError && (
            <p className="signup-error">{googleError}</p>
          )}
        </form>
      </div>
    </main>
  );
};

export default Signup;