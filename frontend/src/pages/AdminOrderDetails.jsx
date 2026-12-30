
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API_BASE_URL from "../utils/api";
import "../styles/AdminDashboard.css";

function AdminOrderDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrder = async () => {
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
                    throw new Error(data.message || "Failed to load order.");
                }

                const foundOrder = (data.orders || []).find(
                    (item) => Number(item.id) === Number(id)
                );

                if (!foundOrder) {
                    throw new Error("Order not found.");
                }

                setOrder(foundOrder);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [id]);

    if (loading) {
        return <div className="admin-dashboard"><p>Loading order...</p></div>;
    }

    if (error) {
        return (
            <div className="admin-dashboard">
                <p className="admin-error-message">{error}</p>
                <button onClick={() => navigate("/admin/orders")}>
                    Back to Orders
                </button>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">
            <button
                className="admin-action-button"
                onClick={() => navigate("/admin/orders")}
            >
                ← Back to Orders
            </button>

            <h1>Order #{order.id}</h1>
            <p>Complete order and transaction information.</p>

            <div className="admin-stats-grid">
                <div className="admin-stat-card">
                    <span>Order Amount</span>
                    <h2>₹{Number(order.amount).toFixed(2)}</h2>
                </div>

                <div className="admin-stat-card">
                    <span>Order Status</span>
                    <h2>{order.status}</h2>
                </div>

                <div className="admin-stat-card">
                    <span>Payment Status</span>
                    <h2>{order.payment_status}</h2>
                </div>
            </div>


            <div className="order-details-grid">

                <section className="order-info-card">
                    <h3>PRODUCT DETAILS</h3>
                    <div className="order-info-row">
                        <span>Product ID</span>
                        <strong>#{order.product_id}</strong>
                    </div>
                    <div className="order-info-row">
                        <span>Product</span>
                        <strong>{order.product_title}</strong>
                    </div>
                </section>

                <section className="order-info-card">
                    <h3>BUYER DETAILS</h3>
                    <div className="order-info-row">
                        <span>Buyer ID</span>
                        <strong>#{order.buyer_id}</strong>
                    </div>
                    <div className="order-info-row">
                        <span>Name</span>
                        <strong>{order.buyer_name}</strong>
                    </div>
                    <div className="order-info-row">
                        <span>Email</span>
                        <strong>{order.buyer_email || "—"}</strong>
                    </div>
                </section>

                <section className="order-info-card">
                    <h3>SELLER DETAILS</h3>
                    <div className="order-info-row">
                        <span>Seller ID</span>
                        <strong>#{order.seller_id}</strong>
                    </div>
                    <div className="order-info-row">
                        <span>Name</span>
                        <strong>{order.seller_name}</strong>
                    </div>
                    <div className="order-info-row">
                        <span>Email</span>
                        <strong>{order.seller_email || "—"}</strong>
                    </div>
                </section>

                <section className="order-info-card">
                    <h3>PAYMENT DETAILS</h3>
                    <div className="order-info-row">
                        <span>Transaction ID</span>
                        <strong>{order.transaction_id || "—"}</strong>
                    </div>
                    <div className="order-info-row">
                        <span>Payment Method</span>
                        <strong>{order.payment_method || "—"}</strong>
                    </div>
                    <div className="order-info-row">
                        <span>Transaction Reference</span>
                        <strong>{order.transaction_reference || "—"}</strong>
                    </div>
                    <div className="order-info-row">
                        <span>Transaction Status</span>
                        <strong>{order.transaction_status || "No transaction"}</strong>
                    </div>
                </section>

                <section className="order-info-card">
                    <h3>ORDER INFORMATION</h3>
                    <div className="order-info-row">
                        <span>Order Date</span>
                        <strong>
                            {order.created_at
                                ? new Date(order.created_at).toLocaleString()
                                : "—"}
                        </strong>
                    </div>
                    <div className="order-info-row">
                        <span>Purchase Request ID</span>
                        <strong>{order.purchase_request_id || "—"}</strong>
                    </div>
                    <div className="order-info-row">
                        <span>Offer ID</span>
                        <strong>{order.offer_id || "—"}</strong>
                    </div>
                </section>

            </div>

        </div>
    );
}

export default AdminOrderDetails;
