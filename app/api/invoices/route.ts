import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

async function getSession() {
  const session = await auth()
  if (!session?.user?.id) {
    return null
  }
  return session
}

export async function GET(req: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const search = searchParams.get("search") || ""
  const status = searchParams.get("status") || ""

  const where: any = { userId: session.user.id }

  if (status) {
    where.status = status
  }

  if (search) {
    where.OR = [
      { invoiceNumber: { contains: search } },
      { client: { name: { contains: search } } },
    ]
  }

  const invoices = await prisma.invoice.findMany({
    where,
    include: {
      client: true,
      items: true,
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(invoices)
}

export async function POST(req: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { clientId, items } = await req.json()

    if (!clientId || !items || items.length === 0) {
      return NextResponse.json(
        { error: "Client and at least one item are required" },
        { status: 400 }
      )
    }

    const year = new Date().getFullYear()
    const lastInvoice = await prisma.invoice.findFirst({
      where: { invoiceNumber: { startsWith: `INV-${year}-` } },
      orderBy: { invoiceNumber: "desc" },
    })

    let nextNumber = 1
    if (lastInvoice) {
      const parts = lastInvoice.invoiceNumber.split("-")
      nextNumber = parseInt(parts[2]) + 1
    }

    const invoiceNumber = `INV-${year}-${String(nextNumber).padStart(4, "0")}`

    const subtotal = items.reduce(
      (sum: number, item: { quantity: number; price: number }) =>
        sum + item.quantity * item.price,
      0
    )
    const total = subtotal

    const invoice = await prisma.invoice.create({
      data: {
        userId: session.user.id,
        clientId,
        invoiceNumber,
        status: "PENDING",
        total,
        items: {
          create: items.map((item: { description: string; quantity: number; price: number }) => ({
            description: item.description,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
      include: {
        client: true,
        items: true,
      },
    })

    return NextResponse.json(invoice, { status: 201 })
  } catch (error) {
    console.error("Create invoice error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
