
import { useEffect, useState } from "react";
import API_BASE_URL from "../utils/api";
import "../styles/AdminDashboard.css";

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/admin/orders`,
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("token")}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load orders.");
                }

                setOrders(data.orders || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const totalOrders = orders.length;

    const pendingPayment = orders.filter(
        (order) => order.payment_status === "PENDING"
    ).length;

    const paidOrders = orders.filter(
        (order) => order.payment_status === "PAID"
    ).length;

    const completedOrders = orders.filter(
        (order) => order.status === "COMPLETED"
    ).length;

    const filteredOrders = orders.filter((order) => {
        const matchesSearch =
            `${order.id} ${order.product_title} ${order.buyer_name} ${order.seller_name}`
                .toLowerCase()
                .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "ALL" || order.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="admin-dashboard">
            <h1>Order Management</h1>
            <p>Monitor marketplace orders and payment statuses.</p>

            <div className="admin-stats-grid">
                <div className="admin-stat-card">
                    <span>Total Orders</span>
                    <h2>{totalOrders}</h2>
                </div>

                <div className="admin-stat-card">
                    <span>Pending Payment</span>
                    <h2>{pendingPayment}</h2>
                </div>

                <div className="admin-stat-card">
                    <span>Paid Orders</span>
                    <h2>{paidOrders}</h2>
                </div>

                <div className="admin-stat-card">
                    <span>Completed Orders</span>
                    <h2>{completedOrders}</h2>
                </div>
            </div>

            <input
                type="text"
                placeholder="Search by order, product, buyer or seller..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
            >
                <option value="ALL">All order statuses</option>
                {[...new Set(orders.map((order) => order.status))].map((status) => (
                    <option key={status} value={status}>{status}</option>
                ))}
            </select>

            {loading ? (
                <p>Loading orders...</p>
            ) : error ? (
                <p className="admin-error-message">{error}</p>
            ) : (
                <div className="admin-table-container">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Product</th>
                                <th>Buyer</th>
                                <th>Seller</th>
                                <th>Amount</th>
                                <th>Order Status</th>
                                <th>Payment Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredOrders.map((order) => (
                                <tr
                                    key={order.id}
                                    onClick={() => window.location.href = `/admin/orders/${order.id}`}
                                    style={{ cursor: "pointer" }}
                                >
                                    <td>{order.id}</td>
                                    <td>{order.product_title}</td>
                                    <td>{order.buyer_name}</td>
                                    <td>{order.seller_name}</td>
                                    <td>₹{Number(order.amount).toFixed(2)}</td>
                                    <td>{order.status}</td>
                                    <td>{order.payment_status}</td>
                                    <td>
                                        {order.created_at
                                            ? new Date(order.created_at).toLocaleDateString()
                                            : "—"}
                                    </td>
                                </tr>
                            ))}

                            {filteredOrders.length === 0 && (
                                <tr>
                                    <td colSpan="8">No orders found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default AdminOrders;
