import { useEffect, useRef, useState } from "react";
import FeedbackControls from "./FeedbackControls";
import Entry3DScene from "./Entry3DScene";

type ParentUser = { id: string; email: string; role: "parent" };
type Mode = "login" | "register";

export default function AuthPanel({ onClose = () => {}, onAuthenticated, onSignedOut, fullPage = false }: { onClose?: () => void; onAuthenticated?: () => void; onSignedOut?: () => void; fullPage?: boolean }) {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [user, setUser] = useState<ParentUser | null>(null);
  const passwordStrength = password.length >= 16 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password) ? 3 : password.length >= 12 && /[A-Za-z]/.test(password) && /[0-9]/.test(password) ? 2 : password.length > 0 ? 1 : 0;
  const emailRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  const authenticatedRef = useRef(onAuthenticated);
  closeRef.current = onClose;
  authenticatedRef.current = onAuthenticated;

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        let response = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(10000) });
        if (response.status >= 500) throw new Error("Parent account services are temporarily unavailable. Please try again shortly.");
        let data = response.ok ? await response.json() : null;
        if (data && !data.authenticated && data.canRefresh) {
          const renewed = await fetch("/api/auth/refresh", {
            method: "POST", credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(10000),
            headers: { "Content-Type": "application/json", Accept: "application/json" }, body: "{}"
          });
          if (renewed.status >= 500) throw new Error("Your session could not be renewed because account services are unavailable. Please try signing in.");
          if (renewed.ok) {
            response = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(10000) });
            if (response.status >= 500) throw new Error("Parent account services are temporarily unavailable. Please try again shortly.");
            data = response.ok ? await response.json() : null;
          }
        }
        if (active && data?.authenticated) { setUser(data.user); authenticatedRef.current?.(); }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "We could not check your account. Please try again.");
      } finally {
        if (active) setChecking(false);
      }
    }
    void restoreSession();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { closeRef.current(); return; }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])'));
      if (!focusable.length) return;
      const first = focusable[0]; const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKeyDown);
    emailRef.current?.focus();
    return () => { active = false; window.removeEventListener("keydown", onKeyDown); };
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST", credentials: "same-origin", cache: "no-store",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "We could not complete that request.");
      if (data.user) {
        setUser(data.user);
        authenticatedRef.current?.();
        setPassword("");
        setMessage(mode === "register" ? "Your parent or guardian account is ready." : "You are signed in.");
      } else {
        setMessage(data.message || "You can now try signing in.");
        setMode("login"); setPassword("");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  async function signOut() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" } });
      if (!response.ok) throw new Error("We could not sign you out. Please try again.");
      setUser(null); setMessage("You have signed out."); onSignedOut?.();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Sign out failed."); }
    finally { setBusy(false); }
  }

  return <div className={"nc-auth-backdrop " + (fullPage ? "nc-auth-fullpage" : "")} role="presentation" onMouseDown={event => { if (!fullPage && event.target === event.currentTarget) onClose(); }}>
    {fullPage && <aside className="nc-auth-story"><p className="nc-eyebrow">THE UKAEGBU’S CLUB HOUSE</p><h1 data-entry-kinetic="headline">Big questions.<br/><em>Bright discoveries.</em></h1><p data-entry-kinetic="copy">A thoughtful learning space where children explore at their own pace and parents stay in control.</p><div className="nc-auth-story-image nc-auth-story-3d" data-entry-interaction="book"><Entry3DScene variant="login" ageBand="innovators"/><span className="nc-auth-image-label">A WORLD BUILT AROUND QUESTIONS</span><span className="nc-auth-image-index">FIELD NOTES / 001</span></div><div className="nc-auth-story-gallery" aria-label="A preview of learning topics"><figure><img src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=700&q=82&auto=format&fit=crop" alt="Earth seen from space" loading="lazy"/><figcaption>Our planet</figcaption></figure><figure><img src="https://images.unsplash.com/photo-1472396961693-142e6e269027?w=700&q=82&auto=format&fit=crop" alt="Wildlife in a natural habitat" loading="lazy"/><figcaption>Living world</figcaption></figure><figure><img src="https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=700&q=82&auto=format&fit=crop" alt="Engineering and technology" loading="lazy"/><figcaption>Make & build</figcaption></figure></div><div className="nc-entry-orbits" aria-label="Two age-specific learning worlds"><div className="nc-entry-orbit nc-entry-orbit-explorer"><span className="nc-orbit-index">05—07 / EXPLORERS</span><strong>Wonder<br/>starts here.</strong><i className="nc-orbit-object nc-orbit-object-a"/><i className="nc-orbit-object nc-orbit-object-b"/></div><div className="nc-entry-orbit nc-entry-orbit-innovator"><span className="nc-orbit-index">09—12 / INNOVATORS</span><strong>Ideas<br/>go further.</strong><i className="nc-orbit-object nc-orbit-object-c"/><i className="nc-orbit-object nc-orbit-object-d"/></div></div><ul><li><strong>Age-aware learning</strong><span>Activities shaped for ages 5–7 and 9–12.</span></li><li><strong>Learn by doing</strong><span>Lessons, games, experiments and guided practice.</span></li><li><strong>Parent-first privacy</strong><span>Children do not need to enter personal details.</span></li></ul></aside>}
    <section ref={dialogRef} className="nc-auth-panel" role={fullPage ? "region" : "dialog"} aria-modal={fullPage ? undefined : true} aria-labelledby="nc-auth-title">
      {fullPage && <div className="nc-auth-feedback-row"><FeedbackControls/></div>}
      {!fullPage && <button className="nc-auth-close" type="button" onClick={onClose} aria-label="Close account panel">×</button>}
      <p className="nc-eyebrow">THE UKAEGBU’S CLUB HOUSE</p>
      <h2 id="nc-auth-title">{user ? "Your account" : mode === "login" ? "Welcome back." : "Create a parent account."}</h2>
      <p className="nc-auth-intro">{user ? "Your learning space is connected to this parent or guardian account." : "A simple, secure account for parents and guardians. Children do not need to enter personal details."}</p>
      {checking ? <p className="nc-auth-status" role="status">Checking your account…</p> : user ? <div className="nc-auth-profile"><span className="nc-auth-avatar" aria-hidden="true">{user.email.slice(0, 1).toUpperCase()}</span><div><strong>{user.email}</strong><small>Parent / guardian account</small></div><button className="nc-button nc-secondary" type="button" disabled={busy} onClick={signOut}>{busy ? "Signing out…" : "Sign out"}</button></div> : <>
        <div className="nc-auth-tabs" role="tablist" aria-label="Account access"><button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); setMessage(""); }}>Sign in</button><button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); setMessage(""); }}>Create account</button></div>
        <form className="nc-auth-form" onSubmit={submit}>
          <label htmlFor="nc-auth-email">Email address</label>
          <input ref={emailRef} id="nc-auth-email" type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" maxLength={254} required placeholder="you@example.com" />
          <label htmlFor="nc-auth-password">Password</label>
          <div className="nc-auth-password"><input id="nc-auth-password" type={showPassword ? "text" : "password"} value={password} onChange={event => setPassword(event.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={12} maxLength={128} required placeholder="At least 12 characters"/><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></svg></button></div>
          <p className="nc-auth-hint">Use 12–128 characters. A longer passphrase is easier to remember and harder to guess.</p>{mode === "register" && <div className="nc-auth-password-strength" aria-live="polite"><div className="nc-auth-strength-track" role="progressbar" aria-label="Password strength guidance" aria-valuemin={0} aria-valuemax={3} aria-valuenow={passwordStrength}><span style={{width:(passwordStrength/3*100)+"%"}}/></div><small>{passwordStrength===0?"Password strength appears here":passwordStrength===1?"Try a longer passphrase with mixed characters":passwordStrength===2?"Good start. A longer unique passphrase is stronger":"Strong password pattern. Avoid reusing it elsewhere."}</small></div> }
          {error && <p className="nc-auth-error" role="alert">{error}</p>}{message && <p className="nc-auth-success" role="status">{message}</p>}
          <button className="nc-button nc-primary nc-auth-submit" type="submit" disabled={busy || !email.trim() || password.length < 12}>{busy ? "Please wait…" : mode === "login" ? "Sign in securely" : "Create parent account"}</button>
        </form>
      </>}
      {user && message && <p className="nc-auth-success" role="status">{message}</p>}
      {user && fullPage && <button className="nc-button nc-primary nc-auth-submit" type="button" onClick={() => authenticatedRef.current?.()}>Continue to age selection</button>}
      <p className="nc-auth-privacy">Passwords are protected with a one-way password hash. Session cookies are secure and unavailable to page scripts.</p>
    </section>
  </div>;
}
