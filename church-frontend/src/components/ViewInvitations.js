// src/components/ViewInvitations.js
import React, { useEffect, useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:3000";

export default function ViewInvitations() {
    const [invitations, setInvitations] = useState([]);

    useEffect(() => {
        axios.get(`${API_BASE}/invitations`)
            .then(res => setInvitations(res.data))
            .catch(err => console.error(err));
    }, []);

    return (
        <div style={{ padding: 20 }}>
            <h2>🎊 Festival Invitations</h2>
            {invitations.length === 0 ? (
                <p>No invitations yet.</p>
            ) : (
                <ul>
                    {invitations.map(inv => (
                        <li key={inv.id}>
                            <a href={inv.url} target="_blank" rel="noopener noreferrer">
                                {inv.name}
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
