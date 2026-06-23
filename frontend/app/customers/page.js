"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import ProtectedRoute from "../../components/ProtectedRoute";
import AppShell from "../../components/AppShell";
import CustomerTable from "../../components/CustomerTable";
import api from "../../lib/api";

const CUSTOMER_PAGE_SIZE = 10;

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [customerPage, setCustomerPage] = useState(1);

  const loadCustomers = async () => {
    setLoading(true);

    try {
      const data = await api.get("/customers", { search, status });
      setCustomers(data);
    } catch (error) {
      toast.error("Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadCustomers, 250);
    return () => clearTimeout(timer);
  }, [search, status]);

  const totalCustomerPages = Math.max(1, Math.ceil(customers.length / CUSTOMER_PAGE_SIZE));
  const firstCustomerIndex = (customerPage - 1) * CUSTOMER_PAGE_SIZE;
  const paginatedCustomers = customers.slice(firstCustomerIndex, firstCustomerIndex + CUSTOMER_PAGE_SIZE);
  const customerRangeEnd = Math.min(firstCustomerIndex + paginatedCustomers.length, customers.length);

  useEffect(() => {
    setCustomerPage(1);
  }, [search, status]);

  useEffect(() => {
    setCustomerPage((currentPage) => Math.min(currentPage, totalCustomerPages));
  }, [totalCustomerPages]);

  const goToPreviousCustomerPage = () => {
    setCustomerPage((currentPage) => Math.max(1, currentPage - 1));
  };

  const goToNextCustomerPage = () => {
    setCustomerPage((currentPage) => Math.min(totalCustomerPages, currentPage + 1));
  };

  const handleDelete = async (customerId) => {
    const confirmed = window.confirm("Are you sure you want to delete this customer?");
    if (!confirmed) return;

    try {
      await api.delete(`/customers/${customerId}`);
      toast.success("Customer deleted successfully");
      loadCustomers();
    } catch (error) {
      toast.error(error.message || "Failed to delete customer");
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="topbar">
          <div className="page-title">
            <h1>Customers</h1>
            <p className="muted">Search, filter, and manage customer records</p>
          </div>
          <Link className="btn btn-primary" href="/customers/new">
            <Plus size={18} />
            Add Customer
          </Link>
        </div>

        <section className="content-card">
          <div className="toolbar">
            <strong>{customers.length} customer records</strong>
            <div className="toolbar-controls">
              <input
                className="search-input"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name"
              />
              <select className="filter-select" value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="">All Status</option>
                <option value="Lead">Lead</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="loading-box">Loading customers...</div>
          ) : (
            <>
              <CustomerTable customers={paginatedCustomers} onDelete={handleDelete} />

              {customers.length > 0 && totalCustomerPages > 1 && (
                <div className="pagination">
                  <span className="pagination-info">
                    Showing {firstCustomerIndex + 1}-{customerRangeEnd} of {customers.length}
                  </span>
                  <div className="pagination-actions">
                    <button
                      className="btn btn-small"
                      type="button"
                      onClick={goToPreviousCustomerPage}
                      disabled={customerPage === 1}
                    >
                      <ChevronLeft size={16} />
                      Previous
                    </button>
                    <span className="pagination-info">
                      Page {customerPage} of {totalCustomerPages}
                    </span>
                    <button
                      className="btn btn-small"
                      type="button"
                      onClick={goToNextCustomerPage}
                      disabled={customerPage === totalCustomerPages}
                    >
                      Next
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </AppShell>
    </ProtectedRoute>
  );
}
