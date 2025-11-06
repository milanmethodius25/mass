import React, { useEffect, useState } from "react";
import API from "../api";

function FileList() {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchFiles = async () => {
        try {
            const res = await API.get("/uploads");
            setFiles(res.data);
        } catch (err) {
            console.error("Error fetching files", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFiles();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this file?")) return;
        try {
            await API.delete(`/uploads/${id}`);
            setFiles(files.filter((f) => f.id !== id));
        } catch (err) {
            console.error("Error deleting file", err);
        }
    };

    if (loading) return <p>Loading files...</p>;

    return (
        <div>
            <h3>Uploaded Files</h3>
            {files.length === 0 ? (
                <p>No files uploaded yet.</p>
            ) : (
                <ul style={styles.list}>
                    {files.map((file) => (
                        <li key={file.id} style={styles.item}>
                            <a href={file.url} target="_blank" rel="noopener noreferrer">
                                {file.filename}
                            </a>
                            <button onClick={() => handleDelete(file.id)} style={styles.delete}>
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
    list: { listStyle: "none", padding: 0 },
    item: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "8px",
        borderBottom: "1px solid #ddd",
        paddingBottom: "5px",
    },
    delete: {
        background: "#f44336",
        color: "white",
        border: "none",
        padding: "5px 10px",
        borderRadius: "4px",
        cursor: "pointer",
    },
};

export default FileList;
