import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [form, setForm] = useState({
    username: "",
    password: "",
    email: "",
    role: "USER",
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch current user and users list
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get current logged in user
        const userRes = await axios.get("http://localhost:3000/api/me");
        setCurrentUser(userRes.data.user);

        // Get all users
        const usersRes = await axios.get("http://localhost:3000/users");
        setUsers(usersRes.data);
      } catch (err) {
        // If not authenticated, redirect to login
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  // Fetch users list
  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:3000/users");
      setUsers(res.data);
    } catch (err) {
      setError("Failed to fetch users");
    }
  };

  // Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  // Handle form submit (add or update user)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (editingId) {
        // Update user - only send role if current user is ADMIN
        const updateData = {
          username: form.username,
          password: form.password,
          email: form.email,
        };
        if (currentUser?.role === "ADMIN" && form.role) {
          updateData.role = form.role;
        }
        await axios.put(`http://localhost:3000/users/${editingId}`, updateData);
        setEditingId(null);
      } else {
        // Create new user (only ADMIN can do this)
        const createData = {
          username: form.username,
          password: form.password,
          email: form.email,
        };
        // Include role if ADMIN is creating user
        if (currentUser?.role === "ADMIN" && form.role) {
          createData.role = form.role;
        }
        await axios.post("http://localhost:3000/users", createData);
      }
      setForm({ username: "", password: "", email: "", role: "USER" });
      fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.errors?.[0]?.msg ||
          "Something went wrong"
      );
    }
  };

  // Handle edit
  const handleEdit = (user) => {
    setForm({
      username: user.username,
      password: "", // Don't pre-fill password
      email: user.email || "",
      role: user.role || "USER",
    });
    setEditingId(user.id);
    setError("");
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      await axios.delete(`http://localhost:3000/users/${id}`);
      fetchUsers();
    } catch (err) {
      setError("Failed to delete user");
    }
  };

  // Handle cancel edit
  const handleCancel = () => {
    setForm({ username: "", password: "", email: "", role: "USER" });
    setEditingId(null);
    setError("");
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:3000/api/logout");
      navigate("/");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 20, textAlign: "center" }}>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 20, maxWidth: 1200, margin: "0 auto" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 30,
          paddingBottom: 20,
          borderBottom: "2px solid #ddd",
        }}
      >
        <div>
          <h1>User Management</h1>
          <p>
            Welcome, {currentUser?.username}! ({currentUser?.role || "USER"})
          </p>
        </div>
        <button
          onClick={handleLogout}
          style={{
            padding: "10px 20px",
            backgroundColor: "#dc3545",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div
          style={{
            padding: 10,
            backgroundColor: "#f8d7da",
            color: "#721c24",
            borderRadius: 4,
            marginBottom: 20,
          }}
        >
          {error}
        </div>
      )}

      {/* Add/Edit User Form - Only show for ADMIN when adding, or when editing */}
      {(currentUser?.role === "ADMIN" || editingId) && (
        <div
          style={{
            border: "1px solid #ddd",
            borderRadius: 8,
            padding: 20,
            marginBottom: 30,
            backgroundColor: "#f9f9f9",
          }}
        >
          <h2>{editingId ? "Edit User" : "Add New User"}</h2>
          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  currentUser?.role === "ADMIN"
                    ? "1fr 1fr 1fr 1fr auto"
                    : "1fr 1fr 1fr auto",
                gap: 10,
                marginBottom: 10,
              }}
            >
              <input
                type="text"
                placeholder="Username"
                name="username"
                value={form.username}
                onChange={handleChange}
                required
                style={{
                  padding: 10,
                  border: "1px solid #ddd",
                  borderRadius: 4,
                  boxSizing: "border-box",
                }}
              />
              <input
                type="password"
                placeholder="Password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required={!editingId}
                style={{
                  padding: 10,
                  border: "1px solid #ddd",
                  borderRadius: 4,
                  boxSizing: "border-box",
                }}
              />
              <input
                type="email"
                placeholder="Email (optional)"
                name="email"
                value={form.email}
                onChange={handleChange}
                style={{
                  padding: 10,
                  border: "1px solid #ddd",
                  borderRadius: 4,
                  boxSizing: "border-box",
                }}
              />
              {/* Role selector - ADMIN can select role when creating or editing */}
              {currentUser?.role === "ADMIN" && (
                <select
                  name="role"
                  value={form.role || "USER"}
                  onChange={handleChange}
                  required
                  style={{
                    padding: 10,
                    border: "1px solid #ddd",
                    borderRadius: 4,
                    boxSizing: "border-box",
                  }}
                >
                  <option value="USER">USER</option>
                  <option value="MODERATOR">MODERATOR</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              )}
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="submit"
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#007bff",
                    color: "white",
                    border: "none",
                    borderRadius: 4,
                    cursor: "pointer",
                  }}
                >
                  {editingId ? "Update" : "Add"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    style={{
                      padding: "10px 20px",
                      backgroundColor: "#6c757d",
                      color: "white",
                      border: "none",
                      borderRadius: 4,
                      cursor: "pointer",
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Users Table */}
      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: 8,
          overflow: "hidden",
        }}
      >
        <h2
          style={{
            padding: 15,
            margin: 0,
            backgroundColor: "#f8f9fa",
            borderBottom: "1px solid #ddd",
          }}
        >
          Users List ({users.length})
        </h2>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ backgroundColor: "#f8f9fa" }}>
              <th
                style={{
                  padding: 12,
                  textAlign: "left",
                  borderBottom: "1px solid #ddd",
                }}
              >
                Username
              </th>
              <th
                style={{
                  padding: 12,
                  textAlign: "left",
                  borderBottom: "1px solid #ddd",
                }}
              >
                Email
              </th>
              {(currentUser?.role === "ADMIN" ||
                currentUser?.role === "MODERATOR") && (
                <th
                  style={{
                    padding: 12,
                    textAlign: "left",
                    borderBottom: "1px solid #ddd",
                  }}
                >
                  Role
                </th>
              )}
              <th
                style={{
                  padding: 12,
                  textAlign: "left",
                  borderBottom: "1px solid #ddd",
                }}
              >
                ID
              </th>
              <th
                style={{
                  padding: 12,
                  textAlign: "center",
                  borderBottom: "1px solid #ddd",
                }}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={
                    currentUser?.role === "ADMIN" ||
                    currentUser?.role === "MODERATOR"
                      ? 5
                      : 4
                  }
                  style={{ padding: 20, textAlign: "center", color: "#6c757d" }}
                >
                  No users found
                </td>
              </tr>
            ) : (
              users.map((user) => {
                // Check if current user can edit this user
                const canEdit =
                  currentUser?.role === "ADMIN" ||
                  currentUser?.role === "MODERATOR" ||
                  (currentUser?.role === "USER" && currentUser?.id === user.id);

                // Check if current user can delete this user (only ADMIN)
                const canDelete = currentUser?.role === "ADMIN";

                return (
                  <tr key={user.id} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: 12 }}>{user.username}</td>
                    <td style={{ padding: 12 }}>{user.email || "N/A"}</td>
                    {(currentUser?.role === "ADMIN" ||
                      currentUser?.role === "MODERATOR") && (
                      <td style={{ padding: 12 }}>
                        <span
                          style={{
                            padding: "4px 8px",
                            borderRadius: 4,
                            fontSize: 12,
                            fontWeight: "bold",
                            backgroundColor:
                              user.role === "ADMIN"
                                ? "#dc3545"
                                : user.role === "MODERATOR"
                                ? "#ffc107"
                                : "#6c757d",
                            color: "white",
                          }}
                        >
                          {user.role || "USER"}
                        </span>
                      </td>
                    )}
                    <td
                      style={{
                        padding: 12,
                        fontFamily: "monospace",
                        fontSize: 12,
                      }}
                    >
                      {user.id}
                    </td>
                    <td style={{ padding: 12, textAlign: "center" }}>
                      {canEdit && (
                        <button
                          onClick={() => handleEdit(user)}
                          style={{
                            padding: "5px 15px",
                            backgroundColor: "#ffc107",
                            color: "black",
                            border: "none",
                            borderRadius: 4,
                            cursor: "pointer",
                            marginRight: 5,
                          }}
                        >
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => handleDelete(user.id)}
                          style={{
                            padding: "5px 15px",
                            backgroundColor: "#dc3545",
                            color: "white",
                            border: "none",
                            borderRadius: 4,
                            cursor: "pointer",
                          }}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
