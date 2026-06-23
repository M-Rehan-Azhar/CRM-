"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ProtectedRoute from "../../../../components/ProtectedRoute";
import AppShell from "../../../../components/AppShell";
import CustomerForm from "../../../../components/CustomerForm";
import api from "../../../../lib/api";

export default function EditCustomerPage() {
  const router = useRouter();
  const params = useParams();
  const customerId = params.id;
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCustomer = async () => {
      try {
        const data = await api.get(`/customers/${customerId}`);
        setCustomer(data);
      } catch (error) {
        toast.error("Customer not found");
        router.push("/customers");
      } finally {
        setLoading(false);
      }
    };

    loadCustomer();
  }, [customerId, router]);

  const handleUpdate = async (formData) => {
    try {
      await api.put(`/customers/${customerId}`, formData);
      toast.success("Customer updated successfully");
      router.push("/customers");
    } catch (error) {
      toast.error(error.message || "Failed to update customer");
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="page-title">
          <h1>Edit Customer</h1>
          <p className="muted">Update customer information</p>
        </div>
        {loading ? (
          <div className="loading-box">Loading customer...</div>
        ) : (
          <CustomerForm initialCustomer={customer} buttonText="Update Customer" onSubmit={handleUpdate} />
        )}
      </AppShell>
    </ProtectedRoute>
  );
}
