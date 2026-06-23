import Link from "next/link";

export default function NotFound() {
  return (
    <main className="center-page">
      <section className="auth-card">
        <div className="brand-row">
          <div className="brand-mark">CRM</div>
          <strong>Page not found</strong>
        </div>
        <h1>404</h1>
        <p className="muted">The page you are looking for does not exist.</p>
        <div className="button-row">
          <Link className="btn btn-primary" href="/">Go Home</Link>
          <Link className="btn" href="/dashboard">Dashboard</Link>
        </div>
      </section>
    </main>
  );
}
