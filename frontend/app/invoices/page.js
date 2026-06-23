import { Suspense } from "react";
import InvoicePageClient from "../../components/InvoicePageClient";

export default function InvoicesPage() {
  return (
    <Suspense fallback={<div className="center-page muted">Loading invoices...</div>}>
      <InvoicePageClient />
    </Suspense>
  );
}
