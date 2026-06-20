"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import { Shell } from "@/components/layout/shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate, formatCurrency } from "@/lib/utils";
import { DataTable } from "@/components/ui/data-table";
import { FileDown } from "lucide-react";

export default function StudentDetailPage() {
  const params = useParams();
  const id = params.id;
  const [student, setStudent] = useState<any>(null);
  const [dues, setDues] = useState<any[]>([]);
  const [ledger, setLedger] = useState<any[]>([]);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/students/${id}/`),
      api.get(`/students/${id}/dues/`),
      api.get(`/students/${id}/ledger/`),
      api.get(`/hrm/student-meetings/?student=${id}`),
    ])
      .then(([sRes, dRes, lRes, mRes]) => {
        setStudent(sRes.data);
        setDues(dRes.data.results || dRes.data);
        setLedger(lRes.data.results || lRes.data);
        setMeetings(mRes.data.results || mRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const downloadPdf = (type: string) => {
    const url =
      type === "invoice"
        ? `/documents/invoice/${id}/`
        : `/documents/student-statement/${id}/`;
    api.get(url, { responseType: "blob" }).then((res) => {
      const blob = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = blob;
      a.download = `${type}_${student?.student_code}.pdf`;
      a.click();
    });
  };

  if (loading) {
    return (
      <Shell>
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">{student?.full_name}</h1>
            <p className="text-muted-foreground">
              {student?.student_code} — {student?.programme_name}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => downloadPdf("statement")}>
              <FileDown className="mr-2 h-4 w-4" /> Statement
            </Button>
            <Button variant="outline" size="sm" onClick={() => downloadPdf("invoice")}>
              <FileDown className="mr-2 h-4 w-4" /> Invoice
            </Button>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Total Fee</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold">BDT {formatCurrency(student?.total_fee)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Total Paid</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-green-600">
                BDT {formatCurrency(student?.total_paid)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Total Due</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-red-600">
                BDT {formatCurrency(student?.total_due)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge status={student?.status} />
              <p className="text-xs text-muted-foreground mt-1">
                {student?.progression_status}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="dues">
          <TabsList>
            <TabsTrigger value="dues">Dues</TabsTrigger>
            <TabsTrigger value="ledger">Ledger</TabsTrigger>
            <TabsTrigger value="meetings">Meetings</TabsTrigger>
            <TabsTrigger value="info">Details</TabsTrigger>
          </TabsList>

          <TabsContent value="dues">
            <DataTable
              columns={[
                { key: "installment_no", label: "#" },
                { key: "coa_name", label: "Fee Head" },
                { key: "due_date", label: "Due Date", render: (v: string) => formatDate(v) },
                { key: "amount", label: "Amount", render: (v: string) => formatCurrency(v), className: "text-right" },
                { key: "paid_amount", label: "Paid", render: (v: string) => formatCurrency(v), className: "text-right" },
                { key: "due_amount", label: "Balance", render: (v: string) => formatCurrency(v), className: "text-right" },
                { key: "status", label: "Status", render: (v: string) => <Badge status={v} /> },
              ]}
              data={dues}
              searchable={false}
            />
          </TabsContent>

          <TabsContent value="ledger">
            <DataTable
              columns={[
                { key: "entry_date", label: "Date", render: (v: string) => formatDate(v) },
                { key: "particulars", label: "Particulars" },
                { key: "debit", label: "Debit", render: (v: string) => v > 0 ? formatCurrency(v) : "—", className: "text-right" },
                { key: "credit", label: "Credit", render: (v: string) => v > 0 ? formatCurrency(v) : "—", className: "text-right" },
                { key: "balance", label: "Balance", render: (v: string) => formatCurrency(v), className: "text-right font-medium" },
              ]}
              data={ledger}
              searchable={false}
            />
          </TabsContent>

          <TabsContent value="meetings">
            <DataTable
              columns={[
                { key: "meeting_date", label: "Date", render: (v: string) => formatDate(v) },
                { key: "counselor_name", label: "Counselor" },
                { key: "meeting_type", label: "Type" },
                { key: "purpose", label: "Purpose" },
                { key: "outcome", label: "Outcome" },
              ]}
              data={meetings}
              searchable={false}
            />
          </TabsContent>

          <TabsContent value="info">
            <Card>
              <CardContent className="pt-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div><strong>Father:</strong> {student?.father_name}</div>
                  <div><strong>Mother:</strong> {student?.mother_name}</div>
                  <div><strong>DOB:</strong> {formatDate(student?.date_of_birth)}</div>
                  <div><strong>Gender:</strong> {student?.gender}</div>
                  <div><strong>Contact:</strong> {student?.contact_no}</div>
                  <div><strong>Email:</strong> {student?.email}</div>
                  <div><strong>Education:</strong> {student?.education_qualification}</div>
                  <div><strong>Referral:</strong> {student?.referral_source}</div>
                  <div><strong>Branch:</strong> {student?.branch_name}</div>
                  <div><strong>Partner:</strong> {student?.partner_name || "None"}</div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Shell>
  );
}