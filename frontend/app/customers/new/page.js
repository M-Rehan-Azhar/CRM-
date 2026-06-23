"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ProtectedRoute from "../../../components/ProtectedRoute";
import AppShell from "../../../components/AppShell";
import CustomerForm from "../../../components/CustomerForm";
import api from "../../../lib/api";

export default function AddCustomerPage() {
  const router = useRouter();

  const handleCreate = async (formData) => {
    try {
      await api.post("/customers", formData);
      toast.success("Customer created successfully");
      router.push("/customers");
    } catch (error) {
      toast.error(error.message || "Failed to create customer");
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="page-title">
          <h1>Add Customer</h1>
          <p className="muted">Create a new CRM customer record</p>
        </div>
        <CustomerForm buttonText="Create Customer" onSubmit={handleCreate} />
      </AppShell>
    </ProtectedRoute>
  );
}
