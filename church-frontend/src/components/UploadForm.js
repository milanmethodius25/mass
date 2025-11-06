import React, { useState } from "react";
import axios from "axios";

const UploadForm = ({ token }) => {
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState("");

    const handleUpload = async () => {
        if (!file) return alert("Please select a file first!");
        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await axios.post("http://localhost:3000/upload", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    "Authorization": `Bearer ${token}`,
                },
            });
            setMessage("✅ File uploaded successfully!");
        } catch (err) {
            setMessage("❌ Upload failed!");
            console.error(err);
        }
    };

    return (
        <div className="p-4 bg-white rounded-lg shadow">
            <h2 className="font-semibold text-lg mb-2">Upload Church Image</h2>
            <input type="file" onChange={(e) => setFile(e.target.files[0])} />
            <button
                onClick={handleUpload}
                className="bg-blue-700 text-white px-4 py-2 rounded mt-3"
            >
                Upload
            </button>
            {message && <p className="mt-2 text-sm">{message}</p>}
        </div>
    );
};

export default UploadForm;
