import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { RadioTower, ShieldCheck } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
export default function Login() {
  const { login } = useAuth(); const navigate = useNavigate();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) { e.preventDefault(); setError(""); setBusy(true); try { await login(email, password); navigate("/"); } catch (err: any) { setError(err.message || "Unable to sign in."); } finally { setBusy(false); } }
  return <div className="auth-page"><div className="auth-brand"><div className="brand-icon"><RadioTower size={25}/></div><b>TELEASSIST</b></div><div className="auth-card"><div className="auth-kicker">WELCOME BACK</div><h1>Sign in to your account</h1><p className="muted">Manage service concerns and track your support requests.</p>{error && <div className="alert error">{error}</div>}<form onSubmit={submit}><label>Email address</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><label>Password</label><input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/><button className="primary-button full" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button></form><div className="auth-foot">New to TELEASSIST? <Link to="/register">Create an account</Link></div><div className="auth-security"><ShieldCheck size={16}/> Your account is protected by Firebase Authentication</div></div><div className="auth-copyright">TELEASSIST · Telecommunications Support Portal</div></div>;
}