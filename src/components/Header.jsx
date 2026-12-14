import { useCart } from "../hooks/useCart.js";
import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";

function Header() {
  const { count, favourites } = useCart();
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <header className="header">
      <NavLink to="/" end className="logo-link">
        <h1 className="logo">CampusEats</h1>
      </NavLink>
      <nav className="nav">
        <NavLink to="/" end className="link">
          Vendors
        </NavLink>
        <NavLink to="/favourites" className="link">
          Favourites <span className="badge">{favourites.length}</span>
        </NavLink>
        <NavLink to="/orders" className="link">
          Orders
        </NavLink>
        <NavLink to="/cart" className="link cart">
          Cart <span className="badge">{count}</span>
        </NavLink>
        {role === 'vendor' && (
          <NavLink to="/dashboard" className="link">
            Dashboard
          </NavLink>
        )}
        {role === 'admin' && (
          <NavLink to="/admin" className="link">
            Admin
          </NavLink>
        )}
        {role === 'student' && (
          <NavLink to="/become-vendor" className="link">
            Sell food
          </NavLink>
        )}
        {user ? (
          <>
            <span className="user-name">
              Hi, {user.displayName || user.email}
              {role && role !== 'student' ? ` (${role})` : ''}
            </span>
            <button type="button" className="link" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <NavLink to="/login">Log in</NavLink>
        )}
      </nav>
    </header>
  );
}

export default Header;
