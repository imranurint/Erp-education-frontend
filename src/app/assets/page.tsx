"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Shell } from "@/components/layout/shell";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Eye } from "lucide-react";
import Link from "next/link";

export default function AssetsPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/assets/").then(r => setData(r.data.results || r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <Shell>
      <DataTable
        columns={[
          { key: "asset_code", label: "Code" },
          { key: "asset_name", label: "Asset Name" },
          { key: "category_name", label: "Category" },
          {
            key: "purchase_price",
            label: "Purchase Price",
            render: (v: string) => `BDT ${formatCurrency(v)}`,
            className: "text-right",
          },
          {
            key: "current_value",
            label: "Current Value",
            render: (v: string) => `BDT ${formatCurrency(v)}`,
            className: "text-right",
          },
          {
            key: "accumulated_depreciation",
            label: "Depreciation",
            render: (v: string) => `BDT ${formatCurrency(v)}`,
            className: "text-right text-red-600",
          },
          {
            key: "condition",
            label: "Condition",
            render: (v: string) => <Badge status={v} />,
          },
          { key: "assigned_to", label: "Assigned To" },
          { key: "branch_name", label: "Branch" },
          {
            key: "status",
            label: "Status",
            render: (v: string) => <Badge status={v} />,
          },
          {
            key: "actions",
            label: "",
            render: (_: any, row: any) => (
              <Link href={`/assets/${row.asset_id}`}>
                <Button variant="ghost" size="icon">
                  <Eye className="h-4 w-4" />
                </Button>
              </Link>
            ),
          },
        ]}
        data={data}
        title="Assets"
        subtitle={`${data.length} assets`}
        loading={loading}
        addLabel="New Asset"
        onAdd={() => {}}
      />
    </Shell>
  );
}