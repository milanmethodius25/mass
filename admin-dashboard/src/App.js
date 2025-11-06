import React from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

function App() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // ✅ Logout handler — clears token and redirects
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <Routes>
      {/* Login route */}
      <Route
        path="/"
        element={token ? <Navigate to="/dashboard" /> : <Login />}
      />

      {/* Dashboard route with onLogout passed */}
      <Route
        path="/dashboard"
        element={
          token ? <Dashboard onLogout={handleLogout} /> : <Navigate to="/" />
        }
      />
    </Routes>
  );
}

export default App;
