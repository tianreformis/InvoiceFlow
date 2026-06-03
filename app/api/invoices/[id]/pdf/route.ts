import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { PDFDocument, StandardFonts, rgb } from "pdf-lib"

async function getSession() {
  const session = await auth()
  if (!session?.user?.id) {
    return null
  }
  return session
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const invoice = await prisma.invoice.findFirst({
    where: { id: params.id, userId: session.user.id },
    include: {
      client: true,
      items: true,
    },
  })

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
  }

  const pdfDoc = await PDFDocument.create()
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  let page = pdfDoc.addPage([612, 792])
  const { width, height } = page.getSize()

  const drawText = (text: string, x: number, y: number, size = 10, bold = false) => {
    page.drawText(text, {
      x,
      y,
      size,
      font: bold ? fontBold : font,
      color: rgb(0.1, 0.1, 0.1),
    })
  }

  // Company header
  drawText("INVOICEFLOW", 50, height - 50, 24, true)
  drawText("123 Business Ave, Suite 100", 50, height - 70, 10)
  drawText("San Francisco, CA 94107", 50, height - 85, 10)
  drawText("hello@invoiceflow.com", 50, height - 100, 10)

  // Invoice title
  drawText("INVOICE", width - 200, height - 50, 24, true)
  drawText(`#${invoice.invoiceNumber}`, width - 200, height - 70, 12)

  // Divider
  page.drawLine({
    start: { x: 50, y: height - 115 },
    end: { x: width - 50, y: height - 115 },
    thickness: 1,
    color: rgb(0.8, 0.8, 0.8),
  })

  // Bill To
  drawText("BILL TO", 50, height - 140, 10, true)
  drawText(invoice.client.name, 50, height - 155, 12)
  drawText(invoice.client.email, 50, height - 170, 10)
  const addressLines = invoice.client.address.split("\n")
  addressLines.forEach((line, i) => {
    drawText(line, 50, height - 185 - i * 14, 10)
  })

  // Status
  const statusColors: Record<string, { r: number; g: number; b: number }> = {
    PAID: { r: 0.1, g: 0.6, b: 0.1 },
    UNPAID: { r: 0.8, g: 0.2, b: 0.1 },
    PENDING: { r: 0.8, g: 0.6, b: 0.1 },
  }
  const statusY = height - 140
  drawText(invoice.status, width - 180, statusY, 14, true)
  drawText(
    `Date: ${new Date(invoice.createdAt).toLocaleDateString("en-US")}`,
    width - 180,
    statusY - 18,
    10
  )

  // Table header
  const tableY = height - 230
  page.drawLine({
    start: { x: 50, y: tableY + 2 },
    end: { x: width - 50, y: tableY + 2 },
    thickness: 1,
    color: rgb(0.8, 0.8, 0.8),
  })

  drawText("Item", 50, tableY - 14, 10, true)
  drawText("Qty", 350, tableY - 14, 10, true)
  drawText("Price", 420, tableY - 14, 10, true)
  drawText("Total", 500, tableY - 14, 10, true)

  page.drawLine({
    start: { x: 50, y: tableY - 22 },
    end: { x: width - 50, y: tableY - 22 },
    thickness: 1,
    color: rgb(0.8, 0.8, 0.8),
  })

  // Table rows
  let rowY = tableY - 40
  invoice.items.forEach((item) => {
    drawText(item.description, 50, rowY, 10)
    drawText(item.quantity.toString(), 350, rowY, 10)
    drawText(`$${item.price.toFixed(2)}`, 420, rowY, 10)
    drawText(`$${(item.quantity * item.price).toFixed(2)}`, 500, rowY, 10)
    rowY -= 20
  })

  // Total
  page.drawLine({
    start: { x: 350, y: rowY - 5 },
    end: { x: width - 50, y: rowY - 5 },
    thickness: 1,
    color: rgb(0.8, 0.8, 0.8),
  })

  drawText("Total:", 420, rowY - 22, 12, true)
  drawText(`$${invoice.total.toFixed(2)}`, 500, rowY - 22, 12, true)

  // Footer
  page.drawLine({
    start: { x: 50, y: 60 },
    end: { x: width - 50, y: 60 },
    thickness: 1,
    color: rgb(0.8, 0.8, 0.8),
  })
  drawText("Thank you for your business!", 50, 40, 10)
  drawText("InvoiceFlow - Automated Invoicing", 50, 25, 8)

  const pdfBytes = await pdfDoc.save()

  return new NextResponse(pdfBytes as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="invoice-${invoice.invoiceNumber}.pdf"`,
    },
  })
}
