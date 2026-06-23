"use client";

import Link from "next/link";
import { Edit, Receipt, Trash2 } from "lucide-react";

export default function CustomerTable({ customers, onDelete }) {
  if (!customers.length) {
    return <div className="empty-box">No customers found.</div>;
  }

  return (
    <div className="table-wrap customer-table-wrap">
      <table className="customer-table">
        <colgroup>
          <col className="customer-col-name" />
          <col className="customer-col-phone" />
          <col className="customer-col-company" />
          <col className="customer-col-status" />
          <col className="customer-col-address" />
          <col className="customer-col-actions" />
        </colgroup>
        <thead>
          <tr>
            <th>Name</th>
            <th>Phone</th>
            <th>Company</th>
            <th>Status</th>
            <th>Address</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => (
            <tr key={customer._id}>
              <td>
                <div className="customer-identity">
                  <span>{customer.name}</span>
                  <small>{customer.email}</small>
                </div>
              </td>
              <td>{customer.phone}</td>
              <td>{customer.company}</td>
              <td>
                <span className={`badge badge-${customer.status}`}>{customer.status}</span>
              </td>
              <td>{customer.address || "N/A"}</td>
              <td>
                <div className="actions">
                  <Link className="btn btn-small" href={`/customers/${customer._id}/edit`}>
                    <Edit size={15} />
                    Edit
                  </Link>
                  <Link className="btn btn-small" href={`/invoices?customer=${customer._id}`}>
                    <Receipt size={15} />
                    Invoice
                  </Link>
                  <button className="btn btn-small btn-danger" type="button" onClick={() => onDelete(customer._id)}>
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
