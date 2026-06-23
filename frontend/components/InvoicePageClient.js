"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import jsPDF from "jspdf";
import { Download, Receipt } from "lucide-react";
import ProtectedRoute from "./ProtectedRoute";
import AppShell from "./AppShell";
import api from "../lib/api";

const emptyInvoiceForm = {
  serviceName: "",
  serviceDescription: "",
  amount: "",
  summary: ""
};

export default function InvoicePageClient() {
  const searchParams = useSearchParams();
  const selectedCustomerId = searchParams.get("customer") || "";
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [createdInvoice, setCreatedInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    customer: selectedCustomerId,
    ...emptyInvoiceForm
  });

  useEffect(() => {
    setCreatedInvoice(null);
    setFormData({ customer: selectedCustomerId, ...emptyInvoiceForm });
  }, [selectedCustomerId]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [customerResponse, invoiceResponse] = await Promise.all([
          api.get("/customers"),
          api.get("/invoices")
        ]);
        setCustomers(customerResponse);
        setInvoices(invoiceResponse);
      } catch (error) {
        toast.error("Failed to load invoice data");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const selectedCustomer = useMemo(() => {
    return customers.find((customer) => customer._id === formData.customer);
  }, [customers, formData.customer]);

  const selectedCustomerInvoice = useMemo(() => {
    return invoices.find((invoice) => invoice.customer?._id === formData.customer);
  }, [invoices, formData.customer]);

  useEffect(() => {
    if (!selectedCustomerInvoice) return;

    setFormData((current) => {
      if (current.customer !== selectedCustomerInvoice.customer?._id) {
        return current;
      }

      return {
        ...current,
        serviceName: selectedCustomerInvoice.serviceName || "",
        serviceDescription: selectedCustomerInvoice.serviceDescription || "",
        amount: selectedCustomerInvoice.amount?.toString() || "",
        summary: selectedCustomerInvoice.summary || ""
      };
    });
  }, [selectedCustomerInvoice]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "customer") {
      setCreatedInvoice(null);
      setFormData({ customer: value, ...emptyInvoiceForm });
      return;
    }

    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const data = await api.post("/invoices", {
        ...formData,
        amount: Number(formData.amount),
        date: new Date()
      });
      setCreatedInvoice(data);
      setInvoices((current) => [data, ...current]);
      toast.success("Invoice generated successfully");
    } catch (error) {
      toast.error(error.message || "Failed to generate invoice");
    } finally {
      setSaving(false);
    }
  };

  const downloadPDF = (invoice = createdInvoice) => {
    if (!invoice) return;

    const customer = invoice.customer;
    if (!customer) {
      toast.error("This invoice has no customer data available.");
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 18;
    const invoiceDate = new Date(invoice.date).toLocaleDateString();
    const amount = Number(invoice.amount || 0).toLocaleString();

    doc.setTextColor(0, 0, 0);
    doc.setDrawColor(0, 0, 0);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("INVOICE", margin, 24);

    doc.setFontSize(11);
    doc.text("CRM System", margin, 34);
    doc.setFont("helvetica", "normal");
    doc.text(`Invoice ID: ${invoice._id?.slice(-8) || "New"}`, pageWidth - margin, 24, { align: "right" });
    doc.text(`Date: ${invoiceDate}`, pageWidth - margin, 34, { align: "right" });

    doc.line(margin, 42, pageWidth - margin, 42);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Customer Details", margin, 56);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Name: ${customer.name}`, margin, 68);
    doc.text(`Company: ${customer.company || "N/A"}`, margin, 76);
    doc.text(`Email: ${customer.email || "N/A"}`, margin, 84);
    doc.text(`Phone: ${customer.phone || "N/A"}`, margin, 92);

    const tableTop = 112;
    const tableWidth = pageWidth - margin * 2;
    const serviceWidth = 50;
    const descriptionWidth = 86;
    const amountWidth = tableWidth - serviceWidth - descriptionWidth;

    doc.setFont("helvetica", "bold");
    doc.rect(margin, tableTop, tableWidth, 12);
    doc.text("Service", margin + 4, tableTop + 8);
    doc.text("Description", margin + serviceWidth + 4, tableTop + 8);
    doc.text("Amount", pageWidth - margin - 4, tableTop + 8, { align: "right" });

    doc.line(margin + serviceWidth, tableTop, margin + serviceWidth, tableTop + 42);
    doc.line(margin + serviceWidth + descriptionWidth, tableTop, margin + serviceWidth + descriptionWidth, tableTop + 42);

    doc.setFont("helvetica", "normal");
    doc.rect(margin, tableTop + 12, tableWidth, 30);
    doc.text(invoice.serviceName || "CRM Service", margin + 4, tableTop + 24);
    const description = doc.splitTextToSize(invoice.serviceDescription || "N/A", descriptionWidth - 8);
    doc.text(description, margin + serviceWidth + 4, tableTop + 22);
    doc.text(`PKR ${amount}`, pageWidth - margin - 4, tableTop + 24, { align: "right" });

    doc.setFont("helvetica", "bold");
    doc.rect(margin + serviceWidth + descriptionWidth, tableTop + 42, amountWidth, 12);
    doc.text("Total", margin + serviceWidth + descriptionWidth + 4, tableTop + 50);
    doc.text(`PKR ${amount}`, pageWidth - margin - 4, tableTop + 50, { align: "right" });

    doc.setFont("helvetica", "bold");
    doc.text("Summary", margin, 190);
    doc.setFont("helvetica", "normal");
    const summary = doc.splitTextToSize(invoice.summary || "Thank you for your business.", tableWidth);
    doc.text(summary, margin, 202);

    doc.line(margin, 260, pageWidth - margin, 260);
    doc.setFontSize(9);
    doc.text("Generated by CRM System", margin, 270);
    doc.text("This is a computer generated invoice.", pageWidth - margin, 270, { align: "right" });

    doc.save(`invoice-${customer.name.replaceAll(" ", "-")}.pdf`);
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="page-title">
          <h1>Invoice Generation</h1>
          <p className="muted">Create invoices for selected CRM customers</p>
        </div>

        {loading ? (
          <div className="loading-box">Loading invoice module...</div>
        ) : (
          <div className="form-grid two-columns">
            <form className="form-card form-grid" onSubmit={handleSubmit}>
              <div className="field">
                <label>Customer</label>
                <select name="customer" value={formData.customer} onChange={handleChange} required>
                  <option value="">Select customer</option>
                  {customers.map((customer) => (
                    <option key={customer._id} value={customer._id}>
                      {customer.name} - {customer.company}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Service Name</label>
                <input name="serviceName" value={formData.serviceName} onChange={handleChange} required />
              </div>

              <div className="field">
                <label>Service Description</label>
                <textarea name="serviceDescription" value={formData.serviceDescription} onChange={handleChange} />
              </div>

              <div className="field">
                <label>Amount</label>
                <input name="amount" type="number" min="0" value={formData.amount} onChange={handleChange} required />
              </div>

              <div className="field">
                <label>Summary</label>
                <textarea name="summary" value={formData.summary} onChange={handleChange} />
              </div>

              <button className="btn btn-primary" type="submit" disabled={saving}>
                <Receipt size={18} />
                {saving ? "Generating..." : "Generate Invoice"}
              </button>
            </form>

            <section className="content-card">
              <h2>Invoice Preview</h2>
              {createdInvoice ? (
                <div className="invoice-preview">
                  <strong>{createdInvoice.customer.name}</strong>
                  <span className="muted">{createdInvoice.customer.email}</span>
                  <span>{createdInvoice.customer.phone}</span>
                  <span>{createdInvoice.customer.company}</span>
                  <span>Service: {createdInvoice.serviceName}</span>
                  <span>Total: PKR {Number(createdInvoice.amount).toLocaleString()}</span>
                  <span>Date: {new Date(createdInvoice.date).toLocaleDateString()}</span>
                  <p className="muted">{createdInvoice.summary || "No summary added."}</p>
                  <button className="btn btn-primary" type="button" onClick={() => downloadPDF(createdInvoice)}>
                    <Download size={18} />
                    Download PDF
                  </button>
                </div>
              ) : (
                <div className="invoice-preview">
                  <strong>{selectedCustomer?.name || "Select a customer"}</strong>
                  <span className="muted">{selectedCustomer?.email || "Invoice details will appear here."}</span>
                  <span>
                    Total: PKR {Number(formData.amount || selectedCustomerInvoice?.amount || 0).toLocaleString()}
                  </span>
                </div>
              )}

              <h2>Recent Invoices</h2>
              <div className="form-grid">
                {invoices.slice(0, 5).map((invoice) => (
                  <div className="invoice-preview" key={invoice._id}>
                    <strong>{invoice.customer?.name || "Deleted customer"}</strong>
                    <span className="muted">{invoice.serviceName}</span>
                    <span>PKR {Number(invoice.amount).toLocaleString()}</span>
                    <button className="btn btn-small" type="button" onClick={() => downloadPDF(invoice)}>
                      <Download size={15} />
                      PDF
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </AppShell>
    </ProtectedRoute>
  );
}
