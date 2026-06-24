"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Shell } from "@/components/layout/shell";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatCurrency } from "@/lib/utils";

export default function AssetMaintenancePage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/asset-maintenance/").then(r => setData(r.data.results || r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <Shell>
      <DataTable
        columns={[
          { key: "asset_code", label: "Asset Code" },
          { key: "asset_name", label: "Asset" },
          { key: "maintenance_date", label: "Date", render: (v: string) => formatDate(v) },
          { key: "maintenance_type", label: "Type" },
          { key: "description", label: "Description" },
          { key: "cost", label: "Cost", render: (v: string) => `BDT ${formatCurrency(v)}`, className: "text-right" },
          { key: "vendor", label: "Vendor" },
          { key: "status", label: "Status", render: (v: string) => <Badge status={v} /> },
        ]}
        data={data}
        title="Asset Maintenance"
        loading={loading}
        addLabel="Log Maintenance"
        onAdd={() => {}}
      />
    </Shell>
  );
}