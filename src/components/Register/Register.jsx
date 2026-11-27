import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../contexts/AuthContext";
import { friendlyAuthError } from "../../firebase/authErrors";

const Register = () => {
  const { createUser, googleLogin } = useAuth();
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;

    const name = form.name.value.trim();
    const photoURL = form.photoURL.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;

    if (password.length < 6) return toast.error("Password must be at least 6 characters.");
    if (!/[A-Z]/.test(password)) return toast.error("Password needs at least one uppercase letter.");
    if (!/[a-z]/.test(password)) return toast.error("Password needs at least one lowercase letter.");

    setBusy(true);
    try {
      await createUser(email, password, name, photoURL);
      toast.success(`Welcome to Artify, ${name || "artist"}!`);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setBusy(true);
    try {
      await googleLogin();
      toast.success("Logged in with Google");
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="section">
      <div className="container narrow">
        <div className="section-header">
          <h2>Create an account</h2>
          <p className="muted">Join Artify to add your artworks, build your gallery and favorites.</p>
        </div>

        <div className="card auth-card">
          <form className="form" onSubmit={handleSubmit}>
            <div className="form-row">
              <label htmlFor="name">Name</label>
              <input id="name" name="name" type="text" autoComplete="name" required />
            </div>

            <div className="form-row">
              <label htmlFor="photoURL">Photo URL (optional)</label>
              <input id="photoURL" name="photoURL" type="url" placeholder="https://..." />
            </div>

            <div className="form-row">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" required />
            </div>

            <div className="form-row">
              <label htmlFor="password">Password</label>
              <div className="password-field">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                />
                <button type="button" className="btn-text" onClick={() => setShowPassword((s) => !s)}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <p className="muted small">At least 6 characters, with an uppercase and a lowercase letter.</p>
            </div>

            <button className="btn-primary full" type="submit" disabled={busy}>
              {busy ? "Creating account..." : "Register"}
            </button>
          </form>

          <div className="divider">
            <span>or</span>
          </div>

          <button type="button" className="btn-outline full" onClick={handleGoogle} disabled={busy}>
            Continue with Google
          </button>

          <p className="form-footer">
            Already have an account? <Link to="/login" state={location.state}>Login</Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Register;
