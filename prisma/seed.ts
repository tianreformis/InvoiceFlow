import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("Seeding database...")

  // Create demo user
  const password = bcrypt.hashSync("password123", 10)
  const user = await prisma.user.upsert({
    where: { email: "demo@invoiceflow.com" },
    update: {},
    create: {
      name: "Demo User",
      email: "demo@invoiceflow.com",
      password,
    },
  })

  console.log("Created demo user: demo@invoiceflow.com / password123")

  // Create clients
  const clients = await Promise.all([
    prisma.client.create({
      data: {
        userId: user.id,
        name: "Acme Corp",
        email: "billing@acmecorp.com",
        address: "123 Main Street\nSuite 400\nNew York, NY 10001",
      },
    }),
    prisma.client.create({
      data: {
        userId: user.id,
        name: "TechStart Inc",
        email: "accounts@techstart.io",
        address: "456 Innovation Drive\nSan Francisco, CA 94105",
      },
    }),
    prisma.client.create({
      data: {
        userId: user.id,
        name: "GreenLeaf Designs",
        email: "info@greenleaf.design",
        address: "789 Creative Blvd\nAustin, TX 73301",
      },
    }),
  ])

  console.log("Created 3 demo clients")

  // Create invoices
  const invoice1 = await prisma.invoice.create({
    data: {
      userId: user.id,
      clientId: clients[0].id,
      invoiceNumber: "INV-2026-0001",
      status: "PAID",
      total: 3200.00,
      items: {
        create: [
          { description: "Web Development - Frontend", quantity: 40, price: 50 },
          { description: "UI/UX Design", quantity: 20, price: 60 },
        ],
      },
    },
  })

  const invoice2 = await prisma.invoice.create({
    data: {
      userId: user.id,
      clientId: clients[1].id,
      invoiceNumber: "INV-2026-0002",
      status: "PENDING",
      total: 1500.00,
      items: {
        create: [
          { description: "Cloud Infrastructure Setup", quantity: 10, price: 150 },
        ],
      },
    },
  })

  const invoice3 = await prisma.invoice.create({
    data: {
      userId: user.id,
      clientId: clients[2].id,
      invoiceNumber: "INV-2026-0003",
      status: "UNPAID",
      total: 2800.00,
      items: {
        create: [
          { description: "Brand Identity Package", quantity: 1, price: 1200 },
          { description: "Website Redesign", quantity: 1, price: 1600 },
        ],
      },
    },
  })

  console.log("Created 3 demo invoices")
  console.log("")
  console.log("Seed completed successfully!")
  console.log("Login with: demo@invoiceflow.com / password123")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
