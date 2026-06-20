"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Shell } from "@/components/layout/shell";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function EmployeesPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/hrm/employees/").then(r => setData(r.data.results || r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <Shell>
      <DataTable
        columns={[
          { key: "employee_code", label: "Code" },
          { key: "user_name", label: "Name" },
          { key: "department_name", label: "Department" },
          { key: "designation_name", label: "Designation" },
          { key: "employment_type", label: "Type" },
          { key: "date_of_joining", label: "Joined", render: (v: string) => formatDate(v) },
          { key: "status", label: "Status", render: (v: string) => <Badge status={v} /> },
          { key: "actions", label: "", render: (_: any, row: any) => (
            <Link href={`/hrm/employees/${row.employee_id}`}>
              <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
            </Link>
          )},
        ]}
        data={data}
        title="Employees"
        loading={loading}
        addLabel="New Employee"
        onAdd={() => {}}
      />
    </Shell>
  );
}