import React, { useState, useEffect } from "react";
import FileUpload from "../components/FileUpload";
import FileList from "../components/FileList";
import InvitationManager from "../components/InvitationManager";
import { useNavigate } from "react-router-dom";

const Dashboard = ({ onLogout }) => {
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [refresh, setRefresh] = useState(0);
    const navigate = useNavigate();

    // Redirect if not logged in
    useEffect(() => {
        if (!token) {
            if (onLogout && typeof onLogout === "function") {
                onLogout();
            } else {
                navigate("/login");
            }
        }
    }, [token, onLogout, navigate]);

    // Handle logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        setToken(null);

        if (onLogout && typeof onLogout === "function") {
            onLogout();
        } else {
            navigate("/login");
        }
    };

    const handleUploadSuccess = () => {
        setRefresh((prev) => prev + 1);
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2>📁 Admin Dashboard</h2>
                <button onClick={handleLogout} style={styles.logout}>
                    Logout
                </button>
            </div>

            {/* 📤 File Upload Section */}
            <FileUpload onUploadSuccess={handleUploadSuccess} token={token} />
            <hr style={{ margin: "20px 0" }} />

            {/* 📋 Uploaded Files List */}
            <FileList refresh={refresh} token={token} />
            <hr style={{ margin: "20px 0" }} />

            {/* 🎉 Invitations Section */}
            <InvitationManager />
        </div>
    );
};

const styles = {
    container: {
        padding: "30px",
        textAlign: "center",
        maxWidth: "700px",
        margin: "auto",
        fontFamily: "Arial",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
    },
    logout: {
        background: "#f44336",
        color: "white",
        border: "none",
        padding: "8px 12px",
        borderRadius: "4px",
        cursor: "pointer",
    },
};

export default Dashboard;
