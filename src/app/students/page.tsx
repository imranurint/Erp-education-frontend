"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Shell } from "@/components/layout/shell";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatCurrency } from "@/lib/utils";
import { Eye, FileDown } from "lucide-react";
import Link from "next/link";

export default function StudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/students/")
      .then((res) => setStudents(res.data.results || res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const downloadStatement = (id: number) => {
    api
      .get(`/documents/student-statement/${id}/`, { responseType: "blob" })
      .then((res) => {
        const url = URL.createObjectURL(res.data);
        const a = document.createElement("a");
        a.href = url;
        a.download = `statement_${id}.pdf`;
        a.click();
      });
  };

  const columns = [
    { key: "student_code", label: "Code" },
    { key: "full_name", label: "Name" },
    {
      key: "programme_name",
      label: "Programme",
      render: (_: any, row: any) => row.programme_name || "—",
    },
    {
      key: "admission_date",
      label: "Admission",
      render: (val: string) => formatDate(val),
    },
    {
      key: "total_fee",
      label: "Total Fee",
      render: (val: string) => `BDT ${formatCurrency(val)}`,
      className: "text-right",
    },
    {
      key: "total_paid",
      label: "Paid",
      render: (val: string) => `BDT ${formatCurrency(val)}`,
      className: "text-right",
    },
    {
      key: "total_due",
      label: "Due",
      render: (val: string) => `BDT ${formatCurrency(val)}`,
      className: "text-right",
    },
    {
      key: "status",
      label: "Status",
      render: (val: string) => <Badge status={val} />,
    },
    {
      key: "actions",
      label: "",
      render: (_: any, row: any) => (
        <div className="flex gap-1">
          <Link href={`/students/${row.student_id}`}>
            <Button variant="ghost" size="icon">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => downloadStatement(row.student_id)}
          >
            <FileDown className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <Shell>
      <DataTable
        columns={columns}
        data={students}
        title="Students"
        subtitle={`${students.length} total students`}
        loading={loading}
        searchPlaceholder="Search by name, code, email..."
        addLabel="New Student"
        onAdd={() => {}}
      />
    </Shell>
  );
}