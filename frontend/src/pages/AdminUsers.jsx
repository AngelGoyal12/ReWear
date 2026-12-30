
import { useEffect, useState } from "react";
import API_BASE_URL from "../utils/api";

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/admin/users`,
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("token")}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load users");
                }

                setUsers(data.users || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    const handleRoleChange = async (user) => {
        const newRole = user.role === "ADMIN" ? "USER" : "ADMIN";

        const confirmed = window.confirm(
            `Are you sure you want to change ${user.name}'s role to ${newRole}?`
        );

        if (!confirmed) return;

        setUpdatingId(user.id);
        setMessage("");
        setError("");

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/admin/users/${user.id}/role`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    },
                    body: JSON.stringify({ role: newRole })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update role.");
            }

            setUsers((previousUsers) =>
                previousUsers.map((item) =>
                    item.id === user.id ? { ...item, role: newRole } : item
                )
            );

            setMessage(data.message);
        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredUsers = users.filter((user) =>
        `${user.name} ${user.email}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    if (loading) return <main className="admin-page">Loading users...</main>;
    if (error) return <main className="admin-page">{error}</main>;

    return (
        <main className="admin-page">
            <div className="admin-heading">
                <p>REWEAR MANAGEMENT</p>
                <h1>User Management</h1>
                <span>View and manage registered marketplace users.</span>
            </div>

            <section className="admin-data-section">
                {message && <p className="admin-success-message">{message}</p>}
                {error && <p className="admin-error-message">{error}</p>}
                <div className="admin-users-toolbar">
                    <h2>All Users ({filteredUsers.length})</h2>

                    <input
                        type="search"
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                <div className="admin-table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Verified</th>
                                <th>Joined</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredUsers.map((user) => (
                                <tr key={user.id}>
                                    <td>{user.id}</td>
                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>{user.role}</td>
                                    <td>{user.is_verified ? "Yes" : "No"}</td>
                                    <td>
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </td>
                                    <td>
                                        {Number(user.id) === Number(JSON.parse(localStorage.getItem("user"))?.id) ? (
                                            <span>Current admin</span>
                                        ) : (
                                            <button
                                                className="admin-action-button"
                                                disabled={updatingId === user.id}
                                                onClick={() => handleRoleChange(user)}
                                            >
                                                {updatingId === user.id
                                                    ? "Updating..."
                                                    : user.role === "ADMIN"
                                                        ? "Remove Admin"
                                                        : "Make Admin"}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}

                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td colSpan="7">No users found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </main>
    );
}

export default AdminUsers;
