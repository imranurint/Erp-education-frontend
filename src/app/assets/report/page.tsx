"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Shell } from "@/components/layout/shell";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { Package, DollarSign, TrendingDown, BarChart3 } from "lucide-react";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

export default function AssetReportPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/assets/summary/").then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#82ca9d", "#ffc658"];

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
        <h1 className="text-2xl font-bold">Asset Report</h1>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <StatCard
            title="Total Assets"
            value={String(data?.total_assets || 0)}
            icon={<Package className="h-4 w-4" />}
          />
          <StatCard
            title="Total Purchase Value"
            value={`BDT ${formatCurrency(data?.total_purchase_value || 0)}`}
            icon={<DollarSign className="h-4 w-4" />}
          />
          <StatCard
            title="Current Book Value"
            value={`BDT ${formatCurrency(data?.total_current_value || 0)}`}
            icon={<BarChart3 className="h-4 w-4" />}
          />
          <StatCard
            title="Total Depreciation"
            value={`BDT ${formatCurrency(data?.total_depreciation || 0)}`}
            icon={<TrendingDown className="h-4 w-4" />}
          />
        </div>

        {/* Charts */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* By Category */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Value by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={(data?.by_category || []).map((c: any) => ({
                      name: c.category__category_name,
                      value: parseFloat(c.value) || 0,
                    }))}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={110}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                  >
                    {(data?.by_category || []).map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => `BDT ${formatCurrency(v)}`} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* By Branch */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Assets by Branch</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={(data?.by_branch || []).map((b: any) => ({
                    branch: b.assigned_branch__branch_name || "Unassigned",
                    count: b.count,
                    value: parseFloat(b.value) || 0,
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="branch" />
                  <YAxis />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="value" fill="#1a365d" name="Value (BDT)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="count" fill="#00C49F" name="Count" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* By Condition & Status */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">By Condition</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={(data?.by_condition || []).map((c: any) => ({
                      name: c.condition,
                      value: c.count,
                    }))}
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {(data?.by_condition || []).map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">By Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(data?.by_status || []).map((s: any, i: number) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: COLORS[i % COLORS.length] }}
                      />
                      <span className="text-sm">{s.status}</span>
                    </div>
                    <span className="text-sm font-medium">{s.count} assets</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Shell>
  );
}