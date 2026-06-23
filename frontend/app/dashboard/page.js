"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, CircleDollarSign, Users, UserCheck, UserX } from "lucide-react";
import ProtectedRoute from "../../components/ProtectedRoute";
import AppShell from "../../components/AppShell";
import StatCard from "../../components/StatCard";
import { useAuth } from "../../context/AuthContext";
import api from "../../lib/api";

const CUSTOMER_PAGE_SIZE = 5;

export default function DashboardPage() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customerPage, setCustomerPage] = useState(1);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [customerResponse, invoiceResponse] = await Promise.all([
          api.get("/customers"),
          api.get("/invoices")
        ]);
        setCustomers(customerResponse);
        setInvoices(invoiceResponse);
      } catch (error) {
        setCustomers([]);
        setInvoices([]);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const totalCustomerPages = Math.max(1, Math.ceil(customers.length / CUSTOMER_PAGE_SIZE));
  const firstCustomerIndex = (customerPage - 1) * CUSTOMER_PAGE_SIZE;
  const paginatedCustomers = customers.slice(firstCustomerIndex, firstCustomerIndex + CUSTOMER_PAGE_SIZE);
  const customerRangeEnd = Math.min(firstCustomerIndex + paginatedCustomers.length, customers.length);

  useEffect(() => {
    setCustomerPage((currentPage) => Math.min(currentPage, totalCustomerPages));
  }, [totalCustomerPages]);

  const goToPreviousCustomerPage = () => {
    setCustomerPage((currentPage) => Math.max(1, currentPage - 1));
  };

  const goToNextCustomerPage = () => {
    setCustomerPage((currentPage) => Math.min(totalCustomerPages, currentPage + 1));
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="topbar">
          <div className="page-title">
            <h1>Dashboard</h1>
            <p className="muted">Hello {user?.name || "Admin"}, here are your latest CRM updates.</p>
          </div>
        </div>

        {loading ? (
          <div className="loading-box">Loading dashboard...</div>
        ) : (
          <>
            <section className="stats-grid">
              <StatCard label="Total Customers" value={customers.length} icon={Users} />
              <StatCard label="Leads" value={customers.filter((item) => item.status === "Lead").length} icon={Activity} />
              <StatCard label="Active Customers" value={customers.filter((item) => item.status === "Active").length} icon={UserCheck} />
              <StatCard label="Inactive Customers" value={customers.filter((item) => item.status === "Inactive").length} icon={UserX} />
              <StatCard label="Total Invoices" value={invoices.length} icon={CircleDollarSign} />
            </section>

            <section className="content-card">
              <div className="section-head">
                <div>
                  <h2>Recent Customers</h2>
                  <p className="muted">Newest customer records are shown first.</p>
                </div>
                <Link className="btn btn-small" href="/customers">
                  View All
                </Link>
              </div>

              {paginatedCustomers.length ? (
                <>
                  <div className="recent-list">
                    {paginatedCustomers.map((customer) => (
                      <Link className="recent-customer" key={customer._id} href={`/customers/${customer._id}/edit`}>
                        <div className="recent-customer-main">
                          <strong>{customer.name}</strong>
                          <span>{customer.company}</span>
                        </div>
                        <span className={`badge badge-${customer.status}`}>{customer.status}</span>
                      </Link>
                    ))}
                  </div>

                  {totalCustomerPages > 1 && (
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
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="empty-box">No customers added yet.</div>
              )}
            </section>
          </>
        )}
      </AppShell>
    </ProtectedRoute>
  );
}
