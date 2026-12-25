import { Routes, Route, Navigate, Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { useCart } from "./context/CartContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Stores from "./pages/Stores";
import StoreProducts from "./pages/StoreProducts";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import Dashboard from "./pages/store/Dashboard";
import StoreProfile from "./pages/store/StoreProfile";
import Products from "./pages/store/Products";
import StoreOrders from "./pages/store/StoreOrders";
import NotFound from "./pages/NotFound";
import Landing from "./pages/Landing";

const homePathFor = (user) => (user?.role === "store" ? "/store/dashboard" : "/stores");

function Navbar() {
  const { user, store, logout } = useAuth();
  const { itemCount, clearCart } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    clearCart();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">🛒 మన పల్లె మార్ట్ </Link>

        <nav className="nav-links">
          {(!user || user.role === "customer") && <NavLink to="/stores">Stores</NavLink>}
          {user?.role === "customer" && (
            <>
              <NavLink to="/cart">Cart{itemCount > 0 ? ` (${itemCount})` : ""}</NavLink>
              <NavLink to="/orders">My Orders</NavLink>
            </>
          )}
          {user?.role === "store" && (
            <>
              <NavLink to="/store/dashboard">Dashboard</NavLink>
              <NavLink to="/store/products">Products</NavLink>
              <NavLink to="/store/orders">Orders</NavLink>
              <NavLink to="/store/profile">Store Profile</NavLink>
            </>
          )}
        </nav>

        <div className="nav-user">
          {user ? (
            <>
              <span className="nav-name">
                {user.role === "store" ? store?.name || user.name : user.name}
              </span>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link className="btn btn-outline btn-sm" to="/login">Login</Link>
              <Link className="btn btn-primary btn-sm" to="/register">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

// Requires login, and optionally a specific role
function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="center-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homePathFor(user)} replace />;
  return children;
}

// Login/Register pages: send already-logged-in users away
function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-screen">Loading...</div>;
  if (user) return <Navigate to={homePathFor(user)} replace />;
  return children;
}



function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-screen">Loading...</div>;
  return user ? <Navigate to={homePathFor(user)} replace /> : <Landing />;
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomeRedirect />} />

        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

        {/* Public browsing */}
        <Route path="/stores" element={<Stores />} />
        <Route path="/stores/:id" element={<StoreProducts />} />

        {/* Customer only */}
        <Route path="/cart" element={<ProtectedRoute roles={["customer"]}><Cart /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute roles={["customer"]}><Checkout /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute roles={["customer"]}><Orders /></ProtectedRoute>} />
        <Route path="/orders/:id" element={<ProtectedRoute roles={["customer"]}><OrderDetail /></ProtectedRoute>} />

        {/* Store only */}
        <Route path="/store/dashboard" element={<ProtectedRoute roles={["store"]}><Dashboard /></ProtectedRoute>} />
        <Route path="/store/profile" element={<ProtectedRoute roles={["store"]}><StoreProfile /></ProtectedRoute>} />
        <Route path="/store/products" element={<ProtectedRoute roles={["store"]}><Products /></ProtectedRoute>} />
        <Route path="/store/orders" element={<ProtectedRoute roles={["store"]}><StoreOrders /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
