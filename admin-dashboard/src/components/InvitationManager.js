import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:3000"; // backend

function InvitationManager() {
    const [invitations, setInvitations] = useState([]);
    const [file, setFile] = useState(null);
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Load all invitations
    useEffect(() => {
        fetchInvitations();
    }, []);

    const fetchInvitations = async () => {
        try {
            const res = await axios.get(`${API_BASE}/invitations`);
            setInvitations(res.data);
        } catch (err) {
            console.error(err);
            setError("Failed to fetch invitations");
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!name || !file) {
            setError("Please enter name and select a PDF file");
            return;
        }

        try {
            setLoading(true);
            const token = localStorage.getItem("token");
            const formData = new FormData();
            formData.append("name", name);
            formData.append("file", file);

            await axios.post(`${API_BASE}/invitations/upload`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    Authorization: `Bearer ${token}`,
                },
            });

            setFile(null);
            setName("");
            fetchInvitations();
        } catch (err) {
            console.error(err);
            setError("Upload failed");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this invitation?")) return;

        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${API_BASE}/invitations/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            fetchInvitations();
        } catch (err) {
            console.error(err);
            alert("Delete failed");
        }
    };

    return (
        <div style={styles.container}>
            <h2>🎉 Manage Festival Invitations</h2>

            {/* Upload Form */}
            <form onSubmit={handleUpload} style={styles.form}>
                <input
                    type="text"
                    placeholder="Invitation Name (e.g. Festival 2025)"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={styles.input}
                />
                <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setFile(e.target.files[0])}
                    style={styles.input}
                />
                <button type="submit" disabled={loading} style={styles.uploadBtn}>
                    {loading ? "Uploading..." : "Upload Invitation"}
                </button>
            </form>

            {error && <p style={styles.error}>{error}</p>}

            <hr />

            {/* List of Invitations */}
            <h3>📜 Previous Invitations</h3>
            {invitations.length === 0 ? (
                <p>No invitations uploaded yet.</p>
            ) : (
                <ul style={styles.list}>
                    {invitations.map((inv) => (
                        <li key={inv.id} style={styles.item}>
                            <a href={inv.url} target="_blank" rel="noopener noreferrer">
                                {inv.name}
                            </a>
                            <button onClick={() => handleDelete(inv.id)} style={styles.deleteBtn}>
                                Delete
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

const styles = {
    container: {
        padding: "20px",
        background: "#fff",
        borderRadius: "10px",
        boxShadow: "0 0 10px rgba(0,0,0,0.1)",
        marginTop: "30px",
    },
    form: { display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" },
    input: { padding: "8px", borderRadius: "5px", border: "1px solid #ccc" },
    uploadBtn: {
        background: "#4CAF50",
        color: "#fff",
        padding: "10px",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer",
    },
    error: { color: "red" },
    list: { listStyle: "none", padding: 0 },
    item: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "#f9f9f9",
        padding: "10px",
        borderRadius: "5px",
        marginBottom: "8px",
    },
    deleteBtn: {
        background: "#f44336",
        color: "#fff",
        border: "none",
        borderRadius: "5px",
        padding: "5px 10px",
        cursor: "pointer",
    },
};

export default InvitationManager;
