"use server";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";


const ProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().nonnegative("Price must be non-negative"),
  quantity: z.coerce.number().int().min(0, "Quantity must be non-negative"),
  sku: z.string().optional(),
  lowStockAt: z.coerce.number().int().min(0).optional(),
});
export async function deleteProduct(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  const id = String(formData.get("id") || "");
  if (!id) throw new Error("Product ID is required");

  await prisma.product.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/inventory");
}

export async function deleteProductsBulk(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  const ids = formData.getAll("id").map((v) => String(v)).filter(Boolean);
  if (ids.length === 0) return;

  await prisma.product.deleteMany({
    where: { id: { in: ids }, userId: user.id },
  });
  revalidatePath("/inventory");
}

//add data
export async function createProduct(formData: FormData) {
  const user = await getCurrentUser();

  const parsed = ProductSchema.safeParse({
    name: formData.get("name"),
    price: formData.get("price"),
    quantity: formData.get("quantity"),
    sku: formData.get("sku") || undefined,
    lowStockAt: formData.get("lowStockAt") || undefined,
  });

  if (!parsed.success) {
    throw new Error("Validation failed");
  }

  await prisma.product.create({
    data: {
      id: randomUUID(),
      ...parsed.data,
      userId: user.id,
      updatedAt: new Date(),
    },
  });
  revalidatePath("/inventory");
  redirect("/inventory");
}

export async function saveProductNote(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  const productId = String(formData.get("productId") || "");
  const note = String(formData.get("note") || "").trim();
  if (!productId) throw new Error("Product ID is required");
  if (!note) throw new Error("Note cannot be empty");

  // Snapshot product info into ProductNote so notes survive product deletion
  const product = await prisma.product.findFirst({
    where: { id: productId, userId: user.id },
    select: { name: true, sku: true, price: true },
  });
  if (!product) throw new Error("Product not found");

  await prisma.productNote.upsert({
    where: { productId },
    create: {
      productId,
      userId: user.id,
      name: product.name,
      sku: product.sku,
      price: product.price,
      note,
    },
    update: {
      name: product.name,
      sku: product.sku,
      price: product.price,
      note,
    },
  });
  revalidatePath("/inventory");
}
