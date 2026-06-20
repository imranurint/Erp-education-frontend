"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Shell } from "@/components/layout/shell";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatCurrency } from "@/lib/utils";
import { FileDown, CheckCircle } from "lucide-react";

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = () => {
    setLoading(true);
    api
      .get("/payments/")
      .then((res) => setPayments(res.data.results || res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPayments(); }, []);

  const approvePayment = async (id: number) => {
    if (!confirm("Approve this payment?")) return;
    await api.post(`/payments/${id}/approve/`);
    fetchPayments();
  };

  const downloadReceipt = (id: number) => {
    api
      .get(`/documents/receipt/${id}/`, { responseType: "blob" })
      .then((res) => {
        const url = URL.createObjectURL(res.data);
        const a = document.createElement("a");
        a.href = url;
        a.download = `receipt_${id}.pdf`;
        a.click();
      });
  };

  const columns = [
    { key: "receipt_no", label: "Receipt No" },
    { key: "student_name", label: "Student" },
    { key: "date", label: "Date", render: (v: string) => formatDate(v) },
    {
      key: "total_amount",
      label: "Amount",
      render: (v: string) => `BDT ${formatCurrency(v)}`,
      className: "text-right",
    },
    { key: "payment_method", label: "Method" },
    {
      key: "status",
      label: "Status",
      render: (v: string) => <Badge status={v} />,
    },
    {
      key: "actions",
      label: "",
      render: (_: any, row: any) => (
        <div className="flex gap-1">
          {row.status === "Pending" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => approvePayment(row.payment_id)}
              className="text-green-600"
            >
              <CheckCircle className="mr-1 h-4 w-4" /> Approve
            </Button>
          )}
          {row.status === "Approved" && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => downloadReceipt(row.payment_id)}
            >
              <FileDown className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <Shell>
      <DataTable
        columns={columns}
        data={payments}
        title="Payments"
        subtitle={`${payments.length} payments`}
        loading={loading}
        addLabel="New Payment"
        onAdd={() => {}}
      />
    </Shell>
  );
}