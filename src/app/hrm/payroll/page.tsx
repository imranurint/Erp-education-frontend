"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Shell } from "@/components/layout/shell";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatCurrency } from "@/lib/utils";
import { FileDown, CheckCircle, DollarSign } from "lucide-react";

export default function PayrollPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = () => {
    setLoading(true);
    api.get("/hrm/payroll/").then(r => setData(r.data.results || r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { fetch(); }, []);

  const downloadPayslip = (itemId: number) => {
    api.get(`/documents/payslip/${itemId}/`, { responseType: "blob" }).then(res => {
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `payslip_${itemId}.pdf`;
      a.click();
    });
  };

  return (
    <Shell>
      <DataTable
        columns={[
          { key: "period_label", label: "Period" },
          { key: "total_employees", label: "Employees" },
          { key: "gross_total", label: "Gross", render: (v: string) => `BDT ${formatCurrency(v)}`, className: "text-right" },
          { key: "deduction_total", label: "Deductions", render: (v: string) => `BDT ${formatCurrency(v)}`, className: "text-right" },
          { key: "net_total", label: "Net Pay", render: (v: string) => `BDT ${formatCurrency(v)}`, className: "text-right font-bold" },
          { key: "status", label: "Status", render: (v: string) => <Badge status={v} /> },
          { key: "actions", label: "", render: (_: any, row: any) => (
            <div className="flex gap-1">
              {row.status === "Processing" && (
                <Button variant="ghost" size="sm" className="text-green-600" onClick={async () => {
                  await api.post(`/hrm/payroll/${row.payroll_id}/approve/`);
                  fetch();
                }}>
                  <CheckCircle className="mr-1 h-4 w-4" /> Approve
                </Button>
              )}
              {row.status === "Approved" && (
                <Button variant="ghost" size="sm" onClick={async () => {
                  await api.post(`/hrm/payroll/${row.payroll_id}/mark_paid/`, { paid_date: new Date().toISOString().split("T")[0] });
                  fetch();
                }}>
                  <DollarSign className="mr-1 h-4 w-4" /> Mark Paid
                </Button>
              )}
            </div>
          )},
        ]}
        data={data}
        title="Payroll"
        loading={loading}
        addLabel="Generate Payroll"
        onAdd={() => {}}
      />
    </Shell>
  );
}