import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../contexts/AuthContext";
import { friendlyAuthError } from "../../firebase/authErrors";

const Login = () => {
  const { signIn, googleLogin } = useAuth();
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    setBusy(true);
    try {
      await signIn(form.email.value.trim(), form.password.value);
      toast.success("Login successful");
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
          <h2>Login</h2>
          <p>Welcome back to Artify.</p>
        </div>

        <div className="card auth-card">
          <form className="form" onSubmit={handleSubmit}>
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
                  autoComplete="current-password"
                  required
                />
                <button type="button" className="btn-text" onClick={() => setShowPassword((s) => !s)}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <button className="btn-primary full" type="submit" disabled={busy}>
              {busy ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="divider">
            <span>or</span>
          </div>

          <button className="btn-outline full" onClick={handleGoogle} disabled={busy}>
            Continue with Google
          </button>

          <p className="form-footer">
            New here?{" "}
            <Link to="/register" state={location.state}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Login;
