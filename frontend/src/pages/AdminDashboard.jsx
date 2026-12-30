
import { useEffect, useState } from "react";
import API_BASE_URL from "../utils/api";
import "../styles/AdminDashboard.css";

function AdminDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/admin/overview`,
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("token")}`
                        }
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Failed to load dashboard");
                }

                setData(result);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) {
        return <div className="admin-loading">Loading marketplace overview...</div>;
    }

    if (error) {
        return <div className="admin-error">{error}</div>;
    }

    const stats = data.statistics;

    const available = Number(stats.availableListings || 0);
    const unavailable = Number(stats.unavailableListings || 0);
    const totalProducts = Number(stats.totalProducts || 0);

    const pending = Number(stats.pendingRequests || 0);
    const otherRequests = Math.max(
        0,
        Number(stats.totalPurchaseRequests || 0) - pending
    );

    const completed = Number(stats.completedOrders || 0);
    const otherOrders = Math.max(
        0,
        Number(stats.totalOrders || 0) - completed
    );

    const percentage = (value, total) =>
        total > 0 ? `${(value / total) * 100}%` : "0%";

    const formatDate = (date) =>
        new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    const metrics = [
        {
            label: "Registered users",
            value: stats.totalUsers,
            note: "Marketplace accounts",
            symbol: "♙"
        },
        {
            label: "Total listings",
            value: stats.totalProducts,
            note: "Products listed",
            symbol: "◇"
        },
        {
            label: "Purchase requests",
            value: stats.totalPurchaseRequests,
            note: `${pending} awaiting review`,
            symbol: "↗"
        },
        {
            label: "Total orders",
            value: stats.totalOrders,
            note: `${completed} completed`,
            symbol: "□"
        }
    ];

    return (
        <main className="admin-page admin-overview">

            {/* WELCOME */}

            <section className="overview-welcome">
                <div>
                    <p className="overview-eyebrow">MARKETPLACE OVERVIEW</p>
                    <h1>Good to see you, Admin.</h1>
                    <span>
                        Here's a look at what's happening across ReWear.
                    </span>
                </div>

                <div className="overview-date">
                    {new Date().toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                    })}
                </div>
            </section>

            {/* KEY METRICS */}

            <section className="overview-metrics">
                {metrics.map((metric) => (
                    <article className="overview-metric" key={metric.label}>
                        <div className="overview-metric-top">
                            <span>{metric.label}</span>
                            <span className="overview-metric-symbol">
                                {metric.symbol}
                            </span>
                        </div>

                        <strong>{metric.value ?? 0}</strong>
                        <small>{metric.note}</small>
                    </article>
                ))}
            </section>

            {/* MARKETPLACE BREAKDOWN */}

            <section className="overview-panels">

                <article className="overview-panel">
                    <div className="overview-panel-heading">
                        <div>
                            <p>LISTINGS</p>
                            <h2>Marketplace inventory</h2>
                        </div>
                        <span>{totalProducts} total</span>
                    </div>

                    <div className="inventory-total">
                        <strong>{available}</strong>
                        <span>available listings</span>
                    </div>

                    <div className="overview-progress">
                        <div
                            className="overview-progress-available"
                            style={{ width: percentage(available, totalProducts) }}
                        />
                    </div>

                    <div className="overview-legend">
                        <div>
                            <span className="legend-dot available-dot" />
                            Available
                            <strong>{available}</strong>
                        </div>

                        <div>
                            <span className="legend-dot unavailable-dot" />
                            Unavailable
                            <strong>{unavailable}</strong>
                        </div>
                    </div>
                </article>

                <article className="overview-panel">
                    <div className="overview-panel-heading">
                        <div>
                            <p>TRANSACTIONS</p>
                            <h2>Marketplace activity</h2>
                        </div>
                    </div>

                    <div className="overview-activity-row">
                        <div>
                            <span>Purchase requests</span>
                            <strong>{stats.totalPurchaseRequests}</strong>
                        </div>
                        <span className="activity-tag pending-tag">
                            {pending} pending
                        </span>
                    </div>

                    <div className="overview-activity-row">
                        <div>
                            <span>Orders</span>
                            <strong>{stats.totalOrders}</strong>
                        </div>
                        <span className="activity-tag completed-tag">
                            {completed} completed
                        </span>
                    </div>

                    <div className="overview-transaction-note">
                        {otherRequests} non-pending requests · {otherOrders} non-completed orders
                    </div>
                </article>

            </section>

            {/* RECENT ACTIVITY */}

            <section className="overview-recent-section">
                <div className="overview-section-heading">
                    <div>
                        <p>PEOPLE</p>
                        <h2>Recently joined</h2>
                    </div>

                    <a href="/admin/users">View all users ↗</a>
                </div>

                <div className="admin-table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Joined</th>
                            </tr>
                        </thead>

                        <tbody>
                            {data.recentUsers.map((user) => (
                                <tr key={user.id}>
                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>{user.role}</td>
                                    <td>{formatDate(user.created_at)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="overview-recent-section">
                <div className="overview-section-heading">
                    <div>
                        <p>COLLECTION</p>
                        <h2>Recently listed products</h2>
                    </div>

                    <a href="/admin/products">View all listings ↗</a>
                </div>

                <div className="admin-table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Seller</th>
                                <th>Price</th>
                                <th>Status</th>
                                <th>Listed</th>
                            </tr>
                        </thead>

                        <tbody>
                            {data.recentProducts.map((product) => (
                                <tr key={product.id}>
                                    <td>{product.title}</td>
                                    <td>{product.seller_name}</td>
                                    <td>₹{product.price}</td>
                                    <td>{product.status}</td>
                                    <td>{formatDate(product.created_at)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

        </main>
    );
}

export default AdminDashboard;
