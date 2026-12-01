import React, { useState } from "react";
import "./register.css";

export default function Register({ onSubmit, apiUrl = "http://localhost:8000/register/" }) {
  const [form, setForm] = useState({ username: "", first_name: "", last_name: "", email: "", password: "" });
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const update = (e) => setForm((current) => ({ ...current, [e.target.name]: e.target.value }));
  async function submit(e) {
    e.preventDefault();
    setStatus("");
    if (onSubmit) {
      onSubmit(form);
      setStatus("Registration form submitted.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (response.ok) setStatus("Registration request sent.");
      else setStatus("The registration endpoint did not accept this request. Check the backend form/API configuration.");
    } catch {
      setStatus("Could not connect to the registration service. Start the backend and try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="register-page">
      <section className="register-panel">
        <div className="register-brand">Dealer<span>Review</span></div>
        <p className="register-kicker">CREATE YOUR ACCOUNT</p>
        <h1>Sign up</h1>
        <p className="register-intro">Join the community and share trusted dealership experiences.</p>
        <form onSubmit={submit} className="register-form">
          <label>Username<input name="username" autoComplete="username" value={form.username} onChange={update} required /></label>
          <div className="register-name-row">
            <label>First name<input name="first_name" autoComplete="given-name" value={form.first_name} onChange={update} required /></label>
            <label>Last name<input name="last_name" autoComplete="family-name" value={form.last_name} onChange={update} required /></label>
          </div>
          <label>Email address<input name="email" type="email" autoComplete="email" value={form.email} onChange={update} required /></label>
          <label>Password<input name="password" type="password" autoComplete="new-password" value={form.password} onChange={update} minLength={8} required /></label>
          <button type="submit" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
        </form>
        {status && <p className="register-status" role="status">{status}</p>}
        <p className="register-login">Already have an account? <a href="http://localhost:8000/login/">Log in</a></p>
      </section>
      <aside className="register-side"><div className="register-side-content"><span className="register-mark">✦</span><h2>Make your next car choice with confidence.</h2><p>Explore reviews, compare dealerships, and become part of a community built on real experiences.</p></div></aside>
    </main>
  );
}
