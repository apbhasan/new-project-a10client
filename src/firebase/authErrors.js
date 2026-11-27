// Turns Firebase auth error codes into messages people can act on.
const MESSAGES = {
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/wrong-password": "Email or password is incorrect.",
  "auth/user-not-found": "No account found with that email.",
  "auth/email-already-in-use": "An account with this email already exists. Try logging in.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/weak-password": "Password is too weak (at least 6 characters).",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/popup-closed-by-user": "Google sign-in was closed before finishing.",
  "auth/cancelled-popup-request": "Google sign-in was cancelled.",
  "auth/popup-blocked": "Your browser blocked the Google pop-up. Allow pop-ups and try again.",
  "auth/unauthorized-domain":
    "This website's domain isn't allowed to sign in yet. Add it in Firebase Console > Authentication > Settings > Authorized domains.",
};

export const friendlyAuthError = (err) =>
  MESSAGES[err?.code] || err?.message || "Something went wrong. Please try again.";
