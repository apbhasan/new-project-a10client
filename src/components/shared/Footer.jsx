import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const Footer = () => {
  const handleSubscribe = (e) => {
    e.preventDefault();
    toast.success("Thanks for subscribing! We'll keep you posted.");
    e.target.reset();
  };

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <h3 className="footer-logo">Artify</h3>
          <p className="footer-text">
            A creative hub for artists and art lovers around the world.
          </p>
          <div className="socials">
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X">
              𝕏
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
              ◎
            </a>
            <a href="https://behance.net" target="_blank" rel="noreferrer" aria-label="Behance">
              Bē
            </a>
          </div>
        </div>

        <div className="footer-links">
          <div>
            <h4>Explore</h4>
            <Link to="/explore">Artworks</Link>
            <Link to="/add-artwork">Add Artwork</Link>
            <Link to="/my-gallery">My Gallery</Link>
            <Link to="/favorites">Favorites</Link>
          </div>
          <div>
            <h4>Account</h4>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </div>
          <div>
            <h4>Stay up to date</h4>
            <form className="footer-form" onSubmit={handleSubscribe}>
              <input type="email" placeholder="Your email address" aria-label="Email address" required />
              <button type="submit" className="btn-primary">
                Join
              </button>
            </form>
          </div>
        </div>
      </div>
      <p className="footer-copy">© {new Date().getFullYear()} Artify. All rights reserved.</p>
    </footer>
  );
};

export default Footer;
