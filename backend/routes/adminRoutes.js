
const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/authMiddleware");

const {
    getDashboardOverview,
    getAllUsers,
    getAllProducts,
    getAllOrders,
    updateUserRole,
    removeProduct
} = require("../controllers/adminController");

const router = express.Router();

// All routes require admin authentication
router.use(authMiddleware, requireAdmin);

// Dashboard overview
router.get("/overview", getDashboardOverview);
router.get("/users", getAllUsers);
router.get("/products", getAllProducts);
router.get("/orders", getAllOrders);
// Update user role
router.patch("/users/:id/role", updateUserRole);

// Remove product
router.patch("/products/:id/remove", removeProduct);

module.exports = router;
