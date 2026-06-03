"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { redirect, useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Download, CheckCircle, Printer } from "lucide-react"
import Link from "next/link"

interface InvoiceItem {
  id: string
  description: string
  quantity: number
  price: number
}

interface Client {
  id: string
  name: string
  email: string
  address: string
}

interface Invoice {
  id: string
  invoiceNumber: string
  status: string
  total: number
  createdAt: string
  client: Client
  items: InvoiceItem[]
}

export default function InvoiceDetailPage() {
  const { data: session, status } = useSession()
  const params = useParams()
  const router = useRouter()
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") {
      redirect("/login")
    }
  }, [status])

  useEffect(() => {
    if (session && params.id) {
      fetchInvoice()
    }
  }, [session, params.id])

  async function fetchInvoice() {
    try {
      const res = await fetch(`/api/invoices/${params.id}`)
      if (!res.ok) {
        router.push("/invoices")
        return
      }
      const data = await res.json()
      setInvoice(data)
    } catch (error) {
      console.error("Failed to fetch invoice:", error)
    } finally {
      setLoading(false)
    }
  }

  async function markAsPaid() {
    setUpdating(true)
    try {
      const res = await fetch(`/api/invoices/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PAID" }),
      })
      if (res.ok) {
        fetchInvoice()
      }
    } catch (error) {
      console.error("Failed to update invoice:", error)
    } finally {
      setUpdating(false)
    }
  }

  async function markAsUnpaid() {
    setUpdating(true)
    try {
      const res = await fetch(`/api/invoices/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "UNPAID" }),
      })
      if (res.ok) {
        fetchInvoice()
      }
    } catch (error) {
      console.error("Failed to update invoice:", error)
    } finally {
      setUpdating(false)
    }
  }

  function downloadPDF() {
    window.open(`/api/invoices/${params.id}/pdf`, "_blank")
  }

  function printInvoice() {
    window.open(`/api/invoices/${params.id}/pdf`, "_blank")
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    )
  }

  if (!invoice) return null

  const statusColors: Record<string, string> = {
    PAID: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100",
    UNPAID: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
    PENDING: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100",
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/invoices">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{invoice.invoiceNumber}</h1>
            <p className="text-muted-foreground mt-1">
              Created on {new Date(invoice.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={downloadPDF}>
            <Download className="h-4 w-4 mr-2" />
            PDF
          </Button>
          <Button variant="outline" onClick={printInvoice}>
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
        </div>
      </div>

      {/* Status and actions */}
      <div className="flex items-center justify-between">
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
            statusColors[invoice.status]
          }`}
        >
          {invoice.status}
        </span>
        <div className="flex gap-2">
          {invoice.status !== "PAID" && (
            <Button onClick={markAsPaid} disabled={updating}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Mark as Paid
            </Button>
          )}
          {invoice.status === "PAID" && (
            <Button variant="outline" onClick={markAsUnpaid} disabled={updating}>
              Mark as Unpaid
            </Button>
          )}
        </div>
      </div>

      {/* Invoice Content */}
      <Card>
        <CardContent className="p-8">
          {/* Company Info */}
          <div className="flex justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-primary">InvoiceFlow</h2>
              <p className="text-sm text-muted-foreground mt-1">
                123 Business Ave, Suite 100
              </p>
              <p className="text-sm text-muted-foreground">
                San Francisco, CA 94107
              </p>
              <p className="text-sm text-muted-foreground">
                hello@invoiceflow.com
              </p>
            </div>
            <div className="text-right">
              <h3 className="text-lg font-bold">{invoice.invoiceNumber}</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Date:{" "}
                {new Date(invoice.createdAt).toLocaleDateString("en-US")}
              </p>
            </div>
          </div>

          <Separator className="mb-8" />

          {/* Bill To */}
          <div className="mb-8">
            <h4 className="text-sm font-semibold text-muted-foreground mb-2">
              BILL TO
            </h4>
            <p className="font-medium">{invoice.client.name}</p>
            <p className="text-sm text-muted-foreground">
              {invoice.client.email}
            </p>
            {invoice.client.address && (
              <p className="text-sm text-muted-foreground whitespace-pre-line">
                {invoice.client.address}
              </p>
            )}
          </div>

          {/* Items Table */}
          <table className="w-full text-sm mb-8">
            <thead>
              <tr className="border-b border-t">
                <th className="text-left py-3 font-medium text-muted-foreground">
                  Item
                </th>
                <th className="text-right py-3 font-medium text-muted-foreground">
                  Quantity
                </th>
                <th className="text-right py-3 font-medium text-muted-foreground">
                  Price
                </th>
                <th className="text-right py-3 font-medium text-muted-foreground">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id} className="border-b">
                  <td className="py-3">{item.description}</td>
                  <td className="py-3 text-right">{item.quantity}</td>
                  <td className="py-3 text-right">
                    ${item.price.toFixed(2)}
                  </td>
                  <td className="py-3 text-right font-medium">
                    ${(item.quantity * item.price).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Total */}
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${invoice.total.toFixed(2)}</span>
              </div>
              <Separator />
            </div>
          </div>

          {/* Status */}
          <div className="mt-8 text-center text-sm text-muted-foreground">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                statusColors[invoice.status]
              }`}
            >
              {invoice.status === "PAID"
                ? "This invoice has been paid"
                : invoice.status === "UNPAID"
                ? "This invoice is unpaid"
                : "This invoice is pending"}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
