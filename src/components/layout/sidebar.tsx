"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Building2,
  Wallet,
  FileText,
  TrendingUp,
  ClipboardList,
  UserCog,
  DollarSign,
  BookOpen,
  Settings,
  ChevronDown,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { useState } from "react";

interface NavItem {
  label: string;
  href?: string;
  icon: React.ReactNode;
  children?: { label: string; href: string }[];
  roles?: string[];
}

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: "Admissions",
    icon: <GraduationCap className="h-4 w-4" />,
    children: [
      { label: "Students", href: "/students" },
      { label: "Programmes", href: "/programmes" },
      { label: "Fee Setup", href: "/fee-setups" },
      { label: "Dues", href: "/dues" },
      { label: "Discounts", href: "/discounts" },
      { label: "Documents", href: "/documents" },
    ],
  },
  {
    label: "Due Collection",
    href: "/payments",
    icon: <Wallet className="h-4 w-4" />,
  },
  {
    label: "Payment Approval",
    href: "/payments/pending",
    icon: <ClipboardList className="h-4 w-4" />,
  },
  {
    label: "Accounts",
    icon: <BookOpen className="h-4 w-4" />,
    children: [
      { label: "Ledgers", href: "/ledgers" },
      { label: "Vouchers", href: "/vouchers" },
      { label: "Chart of Accounts", href: "/coa" },
      { label: "Petty Cash", href: "/petty-cash" },
      { label: "Student Ledger", href: "/student-ledger" },
    ],
  },
  {
    label: "Partners",
    icon: <Building2 className="h-4 w-4" />,
    children: [
      { label: "Partners", href: "/partners" },
      { label: "Universities", href: "/universities" },
    ],
  },
  {
    label: "Progression",
    icon: <TrendingUp className="h-4 w-4" />,
    children: [
      { label: "Progression Records", href: "/progression" },
      { label: "University Commissions", href: "/university-commissions" },
      { label: "Partner Commissions", href: "/partner-commissions" },
    ],
  },
  {
    label: "HRM",
    icon: <UserCog className="h-4 w-4" />,
    children: [
      { label: "Employees", href: "/hrm/employees" },
      { label: "Departments", href: "/hrm/departments" },
      { label: "Leave Requests", href: "/hrm/leave-requests" },
      { label: "Staff Attendance", href: "/hrm/staff-attendance" },
      { label: "Payroll", href: "/hrm/payroll" },
      { label: "Teacher Assignments", href: "/hrm/teacher-assignments" },
      { label: "Counselor Assignments", href: "/hrm/counselor-assignments" },
      { label: "Student Meetings", href: "/hrm/student-meetings" },
    ],
  },
  {
    label: "Reports",
    icon: <FileText className="h-4 w-4" />,
    children: [
      { label: "Dashboard", href: "/reports/dashboard" },
      { label: "Income Statement", href: "/reports/income-statement" },
      { label: "Balance Sheet", href: "/reports/balance-sheet" },
      { label: "Trial Balance", href: "/reports/trial-balance" },
      { label: "Progression", href: "/reports/progression" },
    ],
  },
  {
    label: "Admin",
    icon: <Settings className="h-4 w-4" />,
    roles: ["Super Admin", "Branch Admin"],
    children: [
      { label: "Users", href: "/admin/users" },
      { label: "Branches", href: "/admin/branches" },
      { label: "Exchange Rates", href: "/admin/exchange-rates" },
      { label: "Activity Log", href: "/admin/activity-log" },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const toggle = (label: string) =>
    setOpen((prev) => ({ ...prev, [label]: !prev[label] }));

  const isActive = (href: string) => pathname === href;

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center border-b px-6">
        <div>
          <h1 className="text-lg font-bold text-gray-900">MIE Pathways</h1>
          <p className="text-xs text-gray-500">ERP System</p>
        </div>
      </div>

      {/* User info */}
      <div className="border-b px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
            {user?.name?.charAt(0) || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name || "User"}</p>
            <p className="text-xs text-gray-500 truncate">{user?.role || ""}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          // Role check
          if (item.roles && user && !item.roles.includes(user.role)) {
            return null;
          }

          if (item.href) {
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`nav-link ${isActive(item.href) ? "active" : ""}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          }

          return (
            <div key={item.label}>
              <button
                onClick={() => toggle(item.label)}
                className="nav-link w-full justify-between"
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {open[item.label] ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
              {open[item.label] && item.children && (
                <div className="ml-7 space-y-1 mt-1">
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      className={`nav-link text-xs ${isActive(child.href) ? "active" : ""}`}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="border-t px-3 py-3">
        <button onClick={logout} className="nav-link w-full text-red-600 hover:bg-red-50">
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}