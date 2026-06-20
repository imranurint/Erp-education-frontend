"use client";
import { useState } from "react";
import api from "@/lib/api";
import { Shell } from "@/components/layout/shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import { FileDown } from "lucide-react";

export default function IncomeStatementPage() {
  const [start, setStart] = useState("2025-10-01");
  const [end, setEnd] = useState("2026-06-30");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const generate = () => {
    setLoading(true);
    api
      .get(`/reports/income-statement/?start_date=${start}&end_date=${end}`)
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  };

  const downloadPdf = () => {
    api
      .post(
        "/documents/income-statement/",
        { start_date: start, end_date: end },
        { responseType: "blob" }
      )
      .then((res) => {
        const url = URL.createObjectURL(res.data);
        const a = document.createElement("a");
        a.href = url;
        a.download = `income_statement_${start}_${end}.pdf`;
        a.click();
      });
  };

  return (
    <Shell>
      <div className="space-y-6">
        <div className="flex items-end gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Start Date</label>
            <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">End Date</label>
            <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
          <Button onClick={generate} disabled={loading}>
            {loading ? "Loading..." : "Generate"}
          </Button>
          {data && (
            <Button variant="outline" onClick={downloadPdf}>
              <FileDown className="mr-2 h-4 w-4" /> Download PDF
            </Button>
          )}
        </div>

        {data && (
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-green-700">Income</CardTitle>
              </CardHeader>
              <CardContent>
                <table className="w-full text-sm">
                  <tbody>
                    {(data.income || []).map((item: any, i: number) => (
                      <tr key={i} className="border-b">
                        <td className="py-1">{item.coa__coa_name}</td>
                        <td className="text-right py-1">{formatCurrency(item.amount)}</td>
                      </tr>
                    ))}
                    <tr className="font-bold border-t-2">
                      <td className="py-2">Total Income</td>
                      <td className="text-right py-2">{formatCurrency(data.total_income)}</td>
                    </tr>
                  </tbody>
                </table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-red-700">Expenses</CardTitle>
              </CardHeader>
              <CardContent>
                <table className="w-full text-sm">
                  <tbody>
                    {(data.expense || []).map((item: any, i: number) => (
                      <tr key={i} className="border-b">
                        <td className="py-1">{item.coa__coa_name}</td>
                        <td className="text-right py-1">{formatCurrency(item.amount)}</td>
                      </tr>
                    ))}
                    <tr className="font-bold border-t-2">
                      <td className="py-2">Total Expenses</td>
                      <td className="text-right py-2">{formatCurrency(data.total_expense)}</td>
                    </tr>
                  </tbody>
                </table>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between text-xl font-bold">
                  <span>Net Profit</span>
                  <span className={data.net_profit >= 0 ? "text-green-600" : "text-red-600"}>
                    BDT {formatCurrency(data.net_profit)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Shell>
  );
}