import React, { useState } from "react";
import API from "../api";

function FileUpload({ onUploadSuccess }) {
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState("");

    const handleUpload = async () => {
        if (!file) {
            setMessage("⚠️ Please select a file");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await API.post("/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setMessage("✅ File uploaded successfully!");
            onUploadSuccess(res.data);
            setFile(null);
        } catch (err) {
            console.error(err);
            setMessage("❌ Upload failed");
        }
    };

    return (
        <div style={styles.container}>
            <input
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
                style={styles.input}
            />
            <button onClick={handleUpload} style={styles.button}>
                Upload
            </button>
            {message && <p>{message}</p>}
        </div>
    );
}

const styles = {
    container: { marginTop: "20px" },
    input: { padding: "5px" },
    button: {
        marginLeft: "10px",
        padding: "5px 12px",
        background: "#007bff",
        color: "white",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
    },
};

export default FileUpload;
