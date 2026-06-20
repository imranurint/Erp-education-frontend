"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Shell } from "@/components/layout/shell";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatCurrency } from "@/lib/utils";
import { CheckCircle } from "lucide-react";

export default function VouchersPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = () => {
    setLoading(true);
    api.get("/vouchers/").then(r => setData(r.data.results || r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { fetch(); }, []);

  const approve = async (id: number) => {
    if (!confirm("Approve voucher?")) return;
    await api.post(`/vouchers/${id}/approve/`);
    fetch();
  };

  return (
    <Shell>
      <DataTable
        columns={[
          { key: "voucher_no", label: "Voucher No" },
          { key: "voucher_type", label: "Type" },
          { key: "date", label: "Date", render: (v: string) => formatDate(v) },
          { key: "narration", label: "Narration" },
          { key: "total_debit", label: "Debit", render: (v: string) => formatCurrency(v), className: "text-right" },
          { key: "total_credit", label: "Credit", render: (v: string) => formatCurrency(v), className: "text-right" },
          { key: "status", label: "Status", render: (v: string) => <Badge status={v} /> },
          { key: "actions", label: "", render: (_: any, row: any) =>
            row.status === "Draft" ? (
              <Button variant="ghost" size="sm" onClick={() => approve(row.voucher_id)} className="text-green-600">
                <CheckCircle className="mr-1 h-4 w-4" /> Approve
              </Button>
            ) : null
          },
        ]}
        data={data}
        title="Vouchers"
        loading={loading}
        addLabel="New Voucher"
        onAdd={() => {}}
      />
    </Shell>
  );
}