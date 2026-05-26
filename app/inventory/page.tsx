import ConfirmForm from "@/components/confirm-form";
import Pagination from "@/components/pagination";
import Sidebar from "@/components/sidebar";
import Link from "next/link";
import {
  deleteProduct,
  deleteProductsBulk,
  saveProductNote,
} from "@/lib/actions/products";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  // trim search query to prevent accidental whitespace from causing confusion; empty string is easier to handle than all-whitespace
  const q = (params.q ?? "").trim();
  const page = Math.max(1, Number(params.page ?? 1));
  const pageSize = 5;
// ... build a where clause that always filters by userId, and also filters by name if q is provided
  const where = {
    userId: user.id,
    ...(q ? { name: { contains: q, mode: "insensitive" as const } } : {}),
  };

  const [totalCount, totalProducts] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar currentPath="/inventory" />
      <main className="ml-64 p-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Inventory</h1>
              <p className="text-gray-600 text-sm">Manage your inventory items here.</p>
            </div>
            {/* Bulk delete form lives here; checkboxes in rows associate via form="bulk-delete-form" */}
            <ConfirmForm
              id="bulk-delete-form"
              action={deleteProductsBulk}
              message="Are you sure you want to delete the selected products?"
            >
              <button
                type="submit"
                className="px-3 py-2 text-sm font-medium rounded-md bg-red-600 text-white hover:bg-red-700"
              >
                Delete Selected
              </button>
            </ConfirmForm>
          </div>
        </div>

        <div className="space-y-6">
            {/*search*/}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
            <form className="flex gap-2" action="/inventory" method="GET">
              <input
                name="q"
                placeholder="Search products..."
                defaultValue={q}
                className="flex-1 px-4 py-2 text-gray-900 placeholder:text-gray-600 border border-gray-300 rounded-lg focus:border-transparent"
              />
              <button className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                Search
              </button>
              {q && (
                <Link
                  href="/inventory"
                  className="px-6 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 flex items-center"
                >
                  Clear
                </Link>
              )}
            </form>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase w-10">
                    <input type="checkbox" disabled aria-label="Select all (not implemented)" />
                  </th>
                  <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
                  <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                  <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase">Low Stock</th>
                  <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase">Note</th>
                  <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 bg-white">
                {totalProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        name="id"
                        value={product.id}
                        form="bulk-delete-form"
                        aria-label={`Select ${product.name}`}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.sku}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${product.price.toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.quantity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.lowStockAt}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <form action={saveProductNote} className="flex items-center gap-2">
                        <input type="hidden" name="productId" value={product.id} />
                        <input
                          type="text"
                          name="note"
                          required
                          minLength={1}
                          placeholder="Add a note…"
                          className="px-2 py-1 text-sm text-gray-900 border border-gray-300 rounded-md placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
                        />
                        <button
                          type="submit"
                          className="px-2 py-1 text-xs font-medium rounded-md bg-gray-900 text-white hover:bg-gray-700"
                        >
                          Save
                        </button>
                      </form>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <ConfirmForm
                        action={deleteProduct}
                        message={`Delete "${product.name}"? This can't be undone.`}
                      >
                        <input type="hidden" name="id" value={product.id} />
                        <button type="submit" className="text-red-600 hover:text-red-900">
                          Delete
                        </button>
                      </ConfirmForm>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                baseUrl="/inventory"
                searchParams={{ q }}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
