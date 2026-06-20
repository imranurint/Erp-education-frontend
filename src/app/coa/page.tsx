"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Shell } from "@/components/layout/shell";
import { DataTable } from "@/components/ui/data-table";

export default function COAPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/coa/").then(r => setData(r.data.results || r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <Shell>
      <DataTable
        columns={[
          { key: "coa_code", label: "Code" },
          { key: "coa_name", label: "Account Name" },
          { key: "type", label: "Type" },
          { key: "sub_type", label: "Sub Type" },
          { key: "parent_code", label: "Parent" },
          { key: "status", label: "Status" },
        ]}
        data={data}
        title="Chart of Accounts"
        subtitle={`${data.length} accounts`}
        loading={loading}
      />
    </Shell>
  );
}