import { useEffect, useState } from "react";
import API_BASE_URL from "../utils/api";
import "../styles/AdminDashboard.css";

function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [removingId, setRemovingId] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await fetch(
                    `${API_BASE_URL}/api/admin/products`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load products");
                }

                setProducts(data.products || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const handleRemoveProduct = async (product) => {
        const confirmed = window.confirm(
            `Are you sure you want to remove "${product.title}" from the marketplace?`
        );

        if (!confirmed) return;

        setRemovingId(product.id);
        setMessage("");
        setError("");

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/admin/products/${product.id}/remove`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to remove product.");
            }

            setProducts((previousProducts) =>
                previousProducts.map((item) =>
                    item.id === product.id
                        ? { ...item, status: "REMOVED" }
                        : item
                )
            );

            setMessage(data.message);
        } catch (err) {
            setError(err.message);
        } finally {
            setRemovingId(null);
        }
    };

    const filteredProducts = products.filter((product) =>
        `${product.title} ${product.seller_name} ${product.category}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="admin-dashboard">
            <h1>Product Management</h1>
            <p>Monitor and manage all marketplace listings.</p>
            {message && <p className="admin-success-message">{message}</p>}
            {error && !loading && <p className="admin-error-message">{error}</p>}
            <input
                type="text"
                placeholder="Search by product or seller..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {loading ? (
                <p>Loading products...</p>
            ) : error ? (
                <p>{error}</p>
            ) : (
                <div className="admin-table-container">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Size</th>
                                <th>Condition</th>
                                <th>Price</th>
                                <th>Seller</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredProducts.map((product) => (
                                <tr key={product.id}>
                                    <td>{product.id}</td>
                                    <td>{product.title}</td>
                                    <td>{product.category}</td>
                                    <td>{product.size}</td>
                                    <td>{product.condition_status}</td>
                                    <td>₹{product.price}</td>
                                    <td>
                                        {product.seller_name}
                                        <br />
                                        <small>{product.seller_email}</small>
                                    </td>
                                    <td>{product.status}</td>

                                    <td>
                                        {product.status === "REMOVED" ? (
                                            <span>Removed</span>
                                        ) : (
                                            <button
                                                className="admin-action-button"
                                                disabled={removingId === product.id}
                                                onClick={() => handleRemoveProduct(product)}
                                            >
                                                {removingId === product.id ? "Removing..." : "Remove"}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}

                            {filteredProducts.length === 0 && (
                                <tr>
                                    <td colSpan="9">No products found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default AdminProducts;