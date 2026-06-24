"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import { Shell } from "@/components/layout/shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/ui/data-table";
import { formatDate, formatCurrency } from "@/lib/utils";
import { UserPlus, RotateCcw, Trash2, Wrench } from "lucide-react";

export default function AssetDetailPage() {
  const params = useParams();
  const id = params.id;
  const [asset, setAsset] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchAsset = () => {
    setLoading(true);
    api.get(`/assets/${id}/`).then(r => setAsset(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAsset(); }, [id]);

  const assignAsset = async () => {
    const empId = prompt("Enter Employee ID to assign:");
    if (!empId) return;
    await api.post(`/assets/${id}/assign/`, { employee_id: parseInt(empId) });
    fetchAsset();
  };

  const returnAsset = async () => {
    if (!confirm("Return this asset?")) return;
    await api.post(`/assets/${id}/return_asset/`, { condition: asset?.condition });
    fetchAsset();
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

  const depreciationRate = asset?.category_name ? (
    (parseFloat(asset.accumulated_depreciation) / parseFloat(asset.purchase_price) * 100).toFixed(1)
  ) : "0";

  return (
    <Shell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">{asset?.asset_name}</h1>
            <p className="text-muted-foreground">
              {asset?.asset_code} — {asset?.category_name} — {asset?.manufacturer || ""} {asset?.model_number || ""}
            </p>
          </div>
          <div className="flex gap-2">
            {!asset?.assigned_employee && asset?.status === "Active" && (
              <Button size="sm" onClick={assignAsset}>
                <UserPlus className="mr-2 h-4 w-4" /> Assign
              </Button>
            )}
            {asset?.assigned_employee && (
              <Button variant="outline" size="sm" onClick={returnAsset}>
                <RotateCcw className="mr-2 h-4 w-4" /> Return
              </Button>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-5">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Purchase Price</CardTitle></CardHeader>
            <CardContent><div className="text-lg font-bold">BDT {formatCurrency(asset?.purchase_price)}</div></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Current Value</CardTitle></CardHeader>
            <CardContent><div className="text-lg font-bold text-green-600">BDT {formatCurrency(asset?.current_value)}</div></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Accum. Depreciation</CardTitle></CardHeader>
            <CardContent><div className="text-lg font-bold text-red-600">BDT {formatCurrency(asset?.accumulated_depreciation)}</div></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Depreciation %</CardTitle></CardHeader>
            <CardContent><div className="text-lg font-bold">{depreciationRate}%</div></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Condition</CardTitle></CardHeader>
            <CardContent><Badge status={asset?.condition} /><p className="text-xs text-muted-foreground mt-1">{asset?.status}</p></CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="info">
          <TabsList>
            <TabsTrigger value="info">Details</TabsTrigger>
            <TabsTrigger value="depreciation">Depreciation</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
          </TabsList>

          <TabsContent value="info">
            <Card>
              <CardContent className="pt-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <div><strong>Purchase Date:</strong> {formatDate(asset?.purchase_date)}</div>
                  <div><strong>Salvage Value:</strong> BDT {formatCurrency(asset?.salvage_value)}</div>
                  <div><strong>Depreciation Method:</strong> {asset?.depreciation_method}</div>
                  <div><strong>Serial Number:</strong> {asset?.serial_number || "—"}</div>
                  <div><strong>Model:</strong> {asset?.model_number || "—"}</div>
                  <div><strong>Manufacturer:</strong> {asset?.manufacturer || "—"}</div>
                  <div><strong>Location:</strong> {asset?.location || "—"}</div>
                  <div><strong>Branch:</strong> {asset?.assigned_branch_name || "—"}</div>
                  <div><strong>Assigned To:</strong> {asset?.assigned_employee_name || "Unassigned"}</div>
                  <div><strong>Warranty Expiry:</strong> {formatDate(asset?.warranty_expiry)}</div>
                  <div><strong>Disposal Date:</strong> {formatDate(asset?.disposal_date)}</div>
                  <div><strong>Notes:</strong> {asset?.notes || "—"}</div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="depreciation">
            <DataTable
              columns={[
                { key: "period_label", label: "Period" },
                { key: "depreciation_date", label: "Date", render: (v: string) => formatDate(v) },
                { key: "opening_value", label: "Opening", render: (v: string) => formatCurrency(v), className: "text-right" },
                { key: "depreciation_amount", label: "Depreciation", render: (v: string) => formatCurrency(v), className: "text-right text-red-600" },
                { key: "closing_value", label: "Closing", render: (v: string) => formatCurrency(v), className: "text-right" },
                { key: "accumulated_total", label: "Accumulated", render: (v: string) => formatCurrency(v), className: "text-right font-medium" },
                { key: "status", label: "Status", render: (v: string) => <Badge status={v} /> },
              ]}
              data={asset?.depreciation_history || []}
              searchable={false}
            />
          </TabsContent>

          <TabsContent value="maintenance">
            <DataTable
              columns={[
                { key: "maintenance_date", label: "Date", render: (v: string) => formatDate(v) },
                { key: "maintenance_type", label: "Type" },
                { key: "description", label: "Description" },
                { key: "cost", label: "Cost", render: (v: string) => `BDT ${formatCurrency(v)}`, className: "text-right" },
                { key: "vendor", label: "Vendor" },
                { key: "status", label: "Status", render: (v: string) => <Badge status={v} /> },
              ]}
              data={asset?.maintenance_history || []}
              searchable={false}
              addLabel="Log Maintenance"
              onAdd={() => {}}
            />
          </TabsContent>

          <TabsContent value="assignments">
            <DataTable
              columns={[
                { key: "employee_name", label: "Employee" },
                { key: "employee_code", label: "Code" },
                { key: "assigned_date", label: "Assigned", render: (v: string) => formatDate(v) },
                { key: "return_date", label: "Returned", render: (v: string) => formatDate(v) },
                { key: "condition_at_assignment", label: "Condition (Out)" },
                { key: "condition_at_return", label: "Condition (In)" },
                { key: "status", label: "Status", render: (v: string) => <Badge status={v} /> },
              ]}
              data={asset?.assignment_history || []}
              searchable={false}
            />
          </TabsContent>
        </Tabs>
      </div>
    </Shell>
  );
}