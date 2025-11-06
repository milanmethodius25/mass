import React, { useState } from "react";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  const [token, setToken] = useState(null);

  return (
    <>
      {token ? (
        <AdminDashboard token={token} />
      ) : (
        <AdminLogin onLogin={setToken} />
      )}
    </>
  );
}

export default App;
