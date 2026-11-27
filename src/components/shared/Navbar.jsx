import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../contexts/AuthContext";
import Avatar from "./Avatar";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/explore", label: "Explore" },
  { to: "/add-artwork", label: "Add Artwork" },
  { to: "/my-gallery", label: "My Gallery" },
  { to: "/favorites", label: "Favorites" },
];

const Navbar = () => {
  const { user, logOut, theme, toggleTheme } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    logOut()
      .then(() => {
        toast.success("Logged out");
        navigate("/");
      })
      .catch((err) => toast.error(err.message));
  };

  return (
    <header className={`navbar${scrolled ? " navbar-scrolled" : ""}`}>
      <div className="navbar-inner container">
        <Link to="/" className="logo" aria-label="Artify home">
          <span className="logo-mark">A</span>
          <span className="logo-word">rtify</span>
        </Link>

        <nav
          className={`nav-links${menuOpen ? " nav-links-open" : ""}`}
          onClick={() => setMenuOpen(false)}
        >
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => `nav-link${isActive ? " nav-link-active" : ""}`}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-right">
          <button
            className="icon-btn menu-toggle"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
          <button
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            title={theme === "light" ? "Dark mode" : "Light mode"}
          >
            {theme === "light" ? "☾" : "☀"}
          </button>

          {!user && (
            <>
              <Link to="/login" className="btn-ghost hide-xs">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Join free
              </Link>
            </>
          )}

          {user && (
            <div className="user-menu" tabIndex={0}>
              <Avatar src={user.photoURL} name={user.displayName || user.email} size={38} className="user-avatar" />
              <div className="user-dropdown">
                <p className="dropdown-name">{user.displayName || "Artist"}</p>
                <p className="muted small">{user.email}</p>
                <Link to={`/artists/${encodeURIComponent(user.email)}`} className="dropdown-link">
                  My artist page
                </Link>
                <Link to="/my-gallery" className="dropdown-link">
                  My gallery
                </Link>
                <button onClick={handleLogout} className="btn-outline full">
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
