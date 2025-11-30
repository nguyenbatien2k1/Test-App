import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ username: "", password: "", email: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  // Check if user is already logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/me");
        if (res.data.user) {
          // User is already logged in, redirect to homepage
          navigate("/homepage");
        }
      } catch (err) {
        // Not authenticated, show login form
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigate]);

  // Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const endpoint = isLogin ? "/api/login" : "/api/register";
      const payload = isLogin
        ? { username: form.username, password: form.password }
        : form;

      const res = await axios.post(`http://localhost:3000${endpoint}`, payload);

      if (res.data.user) {
        // Token is automatically saved in HTTP-only cookie by backend
        // Redirect to homepage after successful login/register
        navigate("/homepage");
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.errors?.[0]?.msg ||
          "Something went wrong"
      );
    }
  };

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div
        style={{
          padding: 20,
          textAlign: "center",
          margin: "50px auto",
        }}
      >
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: 20,
        maxWidth: 400,
        margin: "50px auto",
        border: "1px solid #ddd",
        borderRadius: 8,
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: 20 }}>
        {isLogin ? "Login" : "Register"}
      </h2>

      {error && (
        <div
          style={{
            padding: 10,
            backgroundColor: "#f8d7da",
            color: "#721c24",
            borderRadius: 4,
            marginBottom: 15,
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          style={{
            padding: 10,
            backgroundColor: "#d4edda",
            color: "#155724",
            borderRadius: 4,
            marginBottom: 15,
          }}
        >
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 15 }}>
          <input
            type="text"
            placeholder="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
            required
            style={{
              width: "100%",
              padding: 10,
              border: "1px solid #ddd",
              borderRadius: 4,
              boxSizing: "border-box",
            }}
          />
        </div>

        <div style={{ marginBottom: 15 }}>
          <input
            type="password"
            placeholder="Password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
            style={{
              width: "100%",
              padding: 10,
              border: "1px solid #ddd",
              borderRadius: 4,
              boxSizing: "border-box",
            }}
          />
        </div>

        {!isLogin && (
          <div style={{ marginBottom: 15 }}>
            <input
              type="email"
              placeholder="Email (optional)"
              name="email"
              value={form.email}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: 10,
                border: "1px solid #ddd",
                borderRadius: 4,
                boxSizing: "border-box",
              }}
            />
          </div>
        )}

        <button
          type="submit"
          style={{
            width: "100%",
            padding: 12,
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
            fontSize: 16,
            marginBottom: 10,
          }}
        >
          {isLogin ? "Login" : "Register"}
        </button>
      </form>

      <div style={{ textAlign: "center", marginTop: 15 }}>
        <button
          onClick={() => {
            setIsLogin(!isLogin);
            setError("");
            setSuccess("");
            setForm({ username: "", password: "", email: "" });
          }}
          style={{
            background: "none",
            border: "none",
            color: "#007bff",
            cursor: "pointer",
            textDecoration: "underline",
          }}
        >
          {isLogin
            ? "Don't have an account? Register"
            : "Already have an account? Login"}
        </button>
      </div>
    </div>
  );
}
