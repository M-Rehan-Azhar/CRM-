"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { UserPlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      await register(formData);
      toast.success("Registration successful");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="center-page">
      <form className="auth-card form-grid" onSubmit={handleSubmit}>
        <h1>Register</h1>
        <p className="muted">Create an account to manage CRM customers.</p>

        <div className="field">
          <label>Name</label>
          <input name="name" value={formData.name} onChange={handleChange} required />
        </div>

        <div className="field">
          <label>Email</label>
          <input name="email" type="email" value={formData.email} onChange={handleChange} required />
        </div>

        <div className="field">
          <label>Password</label>
          <input name="password" type="password" minLength={6} value={formData.password} onChange={handleChange} required />
        </div>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          <UserPlus size={18} />
          {loading ? "Creating..." : "Register"}
        </button>

        <p className="muted">
          Already registered? <Link href="/login">Login</Link>
        </p>
      </form>
    </main>
  );
}
