"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { LogIn } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      await login(formData);
      toast.success("Login successful");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="center-page">
      <form className="auth-card form-grid" onSubmit={handleSubmit}>
        <h1>Login</h1>
        <p className="muted">Access your protected CRM dashboard.</p>

        <div className="field">
          <label>Email</label>
          <input name="email" type="email" value={formData.email} onChange={handleChange} required />
        </div>

        <div className="field">
          <label>Password</label>
          <input name="password" type="password" value={formData.password} onChange={handleChange} required />
        </div>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          <LogIn size={18} />
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="muted">
          New user? <Link href="/register">Create an account</Link>
        </p>
      </form>
    </main>
  );
}
