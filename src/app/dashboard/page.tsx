"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Shell } from "@/components/layout/shell";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import {
  DollarSign,
  GraduationCap,
  TrendingUp,
  Wallet,
  Users,
  AlertTriangle,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/reports/dashboard/")
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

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
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview for {data?.branch_name || "All Branches"}
          </p>
        </div>

        {/* Stat Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Students"
            value={String(data?.total_students || 0)}
            subtitle={`${data?.active_students || 0} active`}
            icon={<GraduationCap className="h-4 w-4" />}
          />
          <StatCard
            title="Total Collections"
            value={`BDT ${formatCurrency(data?.total_collections || 0)}`}
            icon={<DollarSign className="h-4 w-4" />}
            trend="up"
            trendValue="This month"
          />
          <StatCard
            title="Total Dues Outstanding"
            value={`BDT ${formatCurrency(data?.total_dues_outstanding || 0)}`}
            icon={<Wallet className="h-4 w-4" />}
            trend="down"
          />
          <StatCard
            title="Net Profit"
            value={`BDT ${formatCurrency(data?.net_profit || 0)}`}
            icon={<TrendingUp className="h-4 w-4" />}
          />
        </div>

        {/* Charts Row */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Programme Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Students by Programme</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={data?.programme_distribution || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    dataKey="count"
                    nameKey="programme"
                    label={({ programme, count }) => `${programme}: ${count}`}
                  >
                    {(data?.programme_distribution || []).map(
                      (_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      )
                    )}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Branch Collections */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Collections by Branch</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data?.branch_collections || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="branch" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: number) => `BDT ${formatCurrency(value)}`}
                  />
                  <Bar dataKey="total" fill="#1a365d" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard
            title="Pending Payments"
            value={String(data?.pending_payments || 0)}
            icon={<AlertTriangle className="h-4 w-4" />}
          />
          <StatCard
            title="Overdue Dues"
            value={String(data?.overdue_dues || 0)}
            icon={<AlertTriangle className="h-4 w-4" />}
          />
          <StatCard
            title="Active Employees"
            value={String(data?.active_employees || 0)}
            icon={<Users className="h-4 w-4" />}
          />
        </div>
      </div>
    </Shell>
  );
}