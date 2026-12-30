
import { NavLink, useNavigate } from "react-router-dom";
import "./AdminLayout.css";

function AdminLayout({ children }) {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const menuItems = [
        { label: "Overview", path: "/admin", icon: "📊" },
        { label: "Users", path: "/admin/users", icon: "👥" },
        { label: "Listings", path: "/admin/products", icon: "👕" },
        { label: "Orders", path: "/admin/orders", icon: "📦" },
    ];

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="admin-brand">
                    <h2>rewear<span>.</span></h2>
                    <p>ADMINISTRATION</p>
                </div>

                <div className="admin-menu-label">WORKSPACE</div>

                <nav className="admin-navigation">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/admin"}
                            className={({ isActive }) =>
                                `admin-nav-link ${isActive ? "active" : ""}`
                            }
                        >
                            <span className="admin-nav-icon">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="admin-sidebar-bottom">
                    <div className="admin-profile">
                        <div className="admin-avatar">A</div>
                        <div>
                            <strong>Administrator</strong>
                            <span>ReWear Management</span>
                        </div>
                    </div>

                    <button
                        className="admin-logout"
                        onClick={handleLogout}
                    >
                        ↗ &nbsp; Log out
                    </button>
                </div>
            </aside>

            <div className="admin-main">
                <header className="admin-topbar">
                    <div>
                        <span>REWEAR</span>
                        <span className="admin-topbar-divider">/</span>
                        <span>ADMIN WORKSPACE</span>
                    </div>

                    <button
                        className="admin-view-site"
                        onClick={() => navigate("/")}
                    >
                        View Marketplace ↗
                    </button>
                </header>

                <div className="admin-content">
                    {children}
                </div>
            </div>
        </div>
    );
}

export default AdminLayout;
