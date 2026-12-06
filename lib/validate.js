export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
export const validPassword = (p) => /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(p);
export const PW_HINT = "At least 8 characters, with a letter and a number.";
export function friendlyAuthError(msg = "") {
  const m = msg.toLowerCase();
  if (m.includes("already registered")) return "That email already has an account. Log in instead.";
  if (m.includes("invalid login")) return "Email or password is wrong.";
  if (m.includes("not confirmed")) return "Confirm your email first. Check your inbox for the link.";
  if (m.includes("rate limit")) return "Too many emails sent. Wait a few minutes and try again.";
  if (m.includes("same password")) return "Choose a password you haven't used before.";
  return msg || "Something went wrong. Try again.";
}
