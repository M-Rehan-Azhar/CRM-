import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <main className="hero">
      <section>
        <h1>Customer Relationship Management System</h1>
        <p>
          Manage every customer conversation, lead status, and invoice from one secure workspace.
          Built for growing teams that need a clear dashboard, fast customer updates, and simple
          business tools without unnecessary complexity.
        </p>
        <div className="button-row">
          <Link className="btn btn-primary" href="/login">
            Login
            <ArrowRight size={18} />
          </Link>
          <Link className="btn" href="/register">Create Account</Link>
        </div>
      </section>
    </main>
  );
}
