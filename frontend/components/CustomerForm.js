"use client";

import { useState } from "react";
import { Save } from "lucide-react";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  status: "Lead",
  address: "",
  notes: ""
};

const cleanCustomer = (customer) => {
  if (!customer) return emptyForm;

  return {
    name: customer.name || "",
    email: customer.email || "",
    phone: customer.phone || "",
    company: customer.company || "",
    status: customer.status || "Lead",
    address: customer.address || "",
    notes: customer.notes || ""
  };
};

export default function CustomerForm({ initialCustomer, buttonText = "Save Customer", onSubmit }) {
  const [formData, setFormData] = useState(cleanCustomer(initialCustomer));
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      await onSubmit(formData);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form-card form-grid" onSubmit={handleSubmit}>
      <div className="form-grid two-columns">
        <div className="field">
          <label>Name</label>
          <input name="name" value={formData.name} onChange={handleChange} required />
        </div>

        <div className="field">
          <label>Email</label>
          <input name="email" type="email" value={formData.email} onChange={handleChange} required />
        </div>

        <div className="field">
          <label>Phone</label>
          <input name="phone" value={formData.phone} onChange={handleChange} required />
        </div>

        <div className="field">
          <label>Company</label>
          <input name="company" value={formData.company} onChange={handleChange} required />
        </div>

        <div className="field">
          <label>Status</label>
          <select name="status" value={formData.status} onChange={handleChange} required>
            <option value="Lead">Lead</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="field">
          <label>Address</label>
          <input name="address" value={formData.address || ""} onChange={handleChange} />
        </div>
      </div>

      <div className="field">
        <label>Notes</label>
        <textarea name="notes" value={formData.notes || ""} onChange={handleChange} />
      </div>

      <button className="btn btn-primary" type="submit" disabled={saving}>
        <Save size={18} />
        {saving ? "Saving..." : buttonText}
      </button>
    </form>
  );
}
