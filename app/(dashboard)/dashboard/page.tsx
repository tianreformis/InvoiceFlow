"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { redirect } from "next/navigation"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"
import { FileText, DollarSign, CheckCircle, Clock, AlertCircle } from "lucide-react"

interface DashboardData {
  totalInvoices: number
  paidInvoices: number
  unpaidInvoices: number
  pendingInvoices: number
  totalRevenue: number
  recentInvoices: any[]
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "unauthenticated") {
      redirect("/login")
    }
  }, [status])

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const res = await fetch("/api/invoices")
        const invoices = await res.json()

        const totalInvoices = invoices.length
        const paidInvoices = invoices.filter((i: any) => i.status === "PAID").length
        const unpaidInvoices = invoices.filter((i: any) => i.status === "UNPAID").length
        const pendingInvoices = invoices.filter((i: any) => i.status === "PENDING").length
        const totalRevenue = invoices
          .filter((i: any) => i.status === "PAID")
          .reduce((sum: number, i: any) => sum + i.total, 0)

        setData({
          totalInvoices,
          paidInvoices,
          unpaidInvoices,
          pendingInvoices,
          totalRevenue,
          recentInvoices: invoices.slice(0, 5),
        })
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    if (session) {
      fetchDashboard()
    }
  }, [session])

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    )
  }

  if (!data) return null

  const stats = [
    {
      title: "Total Invoices",
      value: data.totalInvoices,
      icon: FileText,
      color: "text-blue-600 bg-blue-100 dark:bg-blue-900/30",
    },
    {
      title: "Paid",
      value: data.paidInvoices,
      icon: CheckCircle,
      color: "text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30",
    },
    {
      title: "Pending",
      value: data.pendingInvoices,
      icon: Clock,
      color: "text-amber-600 bg-amber-100 dark:bg-amber-900/30",
    },
    {
      title: "Unpaid",
      value: data.unpaidInvoices,
      icon: AlertCircle,
      color: "text-red-600 bg-red-100 dark:bg-red-900/30",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(data.totalRevenue),
      icon: DollarSign,
      color: "text-purple-600 bg-purple-100 dark:bg-purple-900/30",
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, {session?.user?.name}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Recent invoices */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Invoices</CardTitle>
        </CardHeader>
        <CardContent>
          {data.recentInvoices.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No invoices yet. Create your first invoice to get started.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="text-left py-3 px-2 font-medium">Invoice</th>
                    <th className="text-left py-3 px-2 font-medium">Client</th>
                    <th className="text-left py-3 px-2 font-medium">Date</th>
                    <th className="text-right py-3 px-2 font-medium">Amount</th>
                    <th className="text-right py-3 px-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentInvoices.map((inv: any) => (
                    <tr key={inv.id} className="border-b last:border-0">
                      <td className="py-3 px-2 font-medium">{inv.invoiceNumber}</td>
                      <td className="py-3 px-2">{inv.client?.name}</td>
                      <td className="py-3 px-2">
                        {new Date(inv.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-2 text-right">
                        ${inv.total.toFixed(2)}
                      </td>
                      <td className="py-3 px-2 text-right">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            inv.status === "PAID"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100"
                              : inv.status === "UNPAID"
                              ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100"
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
