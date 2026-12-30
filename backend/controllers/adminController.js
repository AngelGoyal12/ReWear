
const pool = require("../config/db");

const getDashboardOverview = async (req, res) => {
    try {
        const [
            [users],
            [products],
            [requests],
            [orders],
            [recentUsers],
            [recentProducts]
        ] = await Promise.all([
            pool.query(`
                SELECT COUNT(*) AS total
                FROM users
            `),

            pool.query(`
                SELECT
                    COUNT(*) AS total,
                    SUM(CASE WHEN status = 'AVAILABLE' THEN 1 ELSE 0 END) AS available,
                    SUM(CASE WHEN status <> 'AVAILABLE' THEN 1 ELSE 0 END) AS unavailable
                FROM products
            `),

            pool.query(`
                SELECT
                    COUNT(*) AS total,
                    SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) AS pending
                FROM purchase_requests
            `),

            pool.query(`
                SELECT
                    COUNT(*) AS total,
                    SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed
                FROM orders
            `),

            pool.query(`
                SELECT id, name, email, role, created_at
                FROM users
                ORDER BY created_at DESC
                LIMIT 5
            `),

            pool.query(`
                SELECT
                    p.id,
                    p.title,
                    p.price,
                    p.status,
                    p.created_at,
                    u.name AS seller_name
                FROM products p
                JOIN users u ON p.seller_id = u.id
                ORDER BY p.created_at DESC
                LIMIT 5
            `)
        ]);

        res.json({
            statistics: {
                totalUsers: Number(users[0].total),
                totalProducts: Number(products[0].total),
                availableListings: Number(products[0].available || 0),
                unavailableListings: Number(products[0].unavailable || 0),
                totalPurchaseRequests: Number(requests[0].total),
                pendingRequests: Number(requests[0].pending || 0),
                totalOrders: Number(orders[0].total),
                completedOrders: Number(orders[0].completed || 0)
            },
            recentUsers,
            recentProducts
        });

    } catch (error) {
        console.error("Admin dashboard error:", error);

        res.status(500).json({
            message: "Failed to load admin dashboard"
        });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const [users] = await pool.query(`
            SELECT
                id,
                name,
                email,
                role,
                is_verified,
                created_at
            FROM users
            ORDER BY created_at DESC
        `);

        res.json({ users });
    } catch (error) {
        console.error("Fetch admin users error:", error);
        res.status(500).json({
            message: "Failed to fetch users"
        });
    }
};


const getAllProducts = async (req, res) => {
    try {
        const [products] = await pool.query(`
            SELECT
                p.id,
                p.title,
                p.category,
                p.size,
                p.condition_status,
                p.price,
                p.status,
                p.created_at,
                u.name AS seller_name,
                u.email AS seller_email
            FROM products p
            JOIN users u ON p.seller_id = u.id
            ORDER BY p.created_at DESC
        `);

        res.json({ products });
    } catch (error) {
        console.error("Fetch admin products error:", error);
        res.status(500).json({
            message: "Failed to fetch products"
        });
    }
};

const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!["USER", "ADMIN"].includes(role)) {
            return res.status(400).json({ message: "Invalid role." });
        }

        if (Number(id) === Number(req.user.id)) {
            return res.status(400).json({
                message: "You cannot change your own admin role."
            });
        }

        const [result] = await pool.query(
            "UPDATE users SET role = ? WHERE id = ?",
            [role, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        res.json({ message: `User role updated to ${role}.` });
    } catch (error) {
        console.error("Update user role error:", error);
        res.status(500).json({ message: "Failed to update user role." });
    }
};

const removeProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            "UPDATE products SET status = 'REMOVED' WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Product not found." });
        }

        res.json({ message: "Product removed successfully." });
    } catch (error) {
        console.error("Remove product error:", error);
        res.status(500).json({ message: "Failed to remove product." });
    }
};

const getAllOrders = async (req, res) => {
    try {
        const [orders] = await pool.query(`
            SELECT
                o.id,
                o.product_id,
                p.title AS product_title,
                o.buyer_id,
                buyer.name AS buyer_name,
                buyer.email AS buyer_email,
                o.seller_id,
                seller.name AS seller_name,
                seller.email AS seller_email,
                o.amount,
                o.status,
                o.payment_status,
                o.created_at,

                pt.id AS transaction_id,
                pt.payment_method,
                pt.transaction_reference,
                pt.payment_status AS transaction_status

            FROM orders o

            JOIN products p ON o.product_id = p.id
            JOIN users buyer ON o.buyer_id = buyer.id
            JOIN users seller ON o.seller_id = seller.id

            LEFT JOIN payment_transactions pt
                ON pt.order_id = o.id

            ORDER BY o.created_at DESC
        `);

        res.json({ orders });

    } catch (error) {
        console.error("Fetch admin orders error:", error);

        res.status(500).json({
            message: "Failed to fetch orders."
        });
    }
};

module.exports = {
    getDashboardOverview,
    getAllUsers,
    getAllProducts,
    getAllOrders,
    updateUserRole,
    removeProduct
};
