import React from "react";
import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        padding: 20,
        textAlign: "center",
      }}
    >
      <h1
        style={{
          fontSize: "120px",
          margin: 0,
          color: "#dc3545",
          fontWeight: "bold",
        }}
      >
        404
      </h1>
      <h2 style={{ fontSize: "32px", margin: "20px 0", color: "#333" }}>
        Page Not Found
      </h2>
      <p style={{ fontSize: "18px", color: "#6c757d", marginBottom: "30px" }}>
        The page you are looking for does not exist.
      </p>
      <div style={{ display: "flex", gap: 15 }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            padding: "12px 24px",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
            fontSize: 16,
          }}
        >
          Go Back
        </button>
        <button
          onClick={() => navigate("/")}
          style={{
            padding: "12px 24px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
            fontSize: 16,
          }}
        >
          Go to Home
        </button>
      </div>
    </div>
  );
}
