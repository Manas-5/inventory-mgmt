// import { stackServerApp } from "@/stack/server";

import ProductsChart from "@/components/products-chart";
import Sidebar from "@/components/sidebar";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AlertTriangle, BarChart3 } from "lucide-react";
import StockLevels from "./stock-levels";
import TotalValueCard from "./total-value-card";

async function getEurToUsdRate(): Promise<number> {
  try {
    const res = await fetch(
      "https://api.frankfurter.app/latest?from=EUR&to=USD",
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) throw new Error("rate fetch failed");
    const data = (await res.json()) as { rates: { USD: number } };
    return data.rates.USD;
  } catch {
    return 1.08; // fallback if the API is down
  }
}

export default async function DashboardPage() {

  const user = await getCurrentUser();
  const useId = user.id;
  //where is a filter that allows us to specify conditions for the count. In this case, we are counting only the products that belong to the current user by matching the userId with the useId variable.
  const totalProducts = await prisma.product.count({ where: { userId: useId } }); //here userId is the foreign key in the product table that references the user table
  console.log("Total Products:", totalProducts);
  const lowStock = await prisma.product.count({
    where: {
      userId: useId,
      quantity: {
        lte: 5, // products with quantity less than or equal to 5
      },
    },
  });
  console.log("Low Stock Products:", lowStock);

  const allProducts = await prisma.product.findMany({
    where: { userId: useId },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, price: true, quantity: true, lowStockAt: true, createdAt: true },
  });

  // Prepare data for the products chart
  const now = new Date();
  const weeklyProductsData: { week: string; Products: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - i * 7);
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const weekLabel = `${String(weekStart.getMonth() + 1).padStart(2, "0")}/${String(weekStart.getDate()).padStart(2, "0")}`;
    const weekProducts = allProducts.filter((product) => {
      const productDate = new Date(product.createdAt);
      return productDate >= weekStart && productDate <= weekEnd;
    });

    weeklyProductsData.push({ week: weekLabel, Products: weekProducts.length });
  }
  console.log("Weekly Products Data:", weeklyProductsData);

  const recent = await prisma.product.findMany({
    where: { userId: useId },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  console.log("Recent Products:", recent);

  const totalValue = allProducts.reduce((sum, product) => sum + Number(product.price) * (Number(product.quantity)), 0);
  const eurToUsd = await getEurToUsdRate();

  // Efficiency breakdown: each product is exactly one of in-stock / low-stock / out-of-stock
  const outOfStockCount = allProducts.filter((p) => p.quantity === 0).length;
  const lowStockCount = allProducts.filter((p) => {
    const threshold = p.lowStockAt ?? 5;
    return p.quantity > 0 && p.quantity <= threshold;
  }).length;
  const inStockCount = allProducts.length - lowStockCount - outOfStockCount;

  const inStockPct = totalProducts > 0 ? Math.round((inStockCount / totalProducts) * 100) : 0;
  const lowStockPct = totalProducts > 0 ? Math.round((lowStockCount / totalProducts) * 100) : 0;
  const outOfStockPct = totalProducts > 0 ? Math.round((outOfStockCount / totalProducts) * 100) : 0;
  // since it is a reduce functionn ,i need to pass initial value of 0 as the second argument to the reduce function. This ensures that the sum starts at 0 and accumulates the total value correctly. The reduce function iterates over each product in the allProducts array, calculates the value of each product by multiplying its price by its quantity, and adds it to the running total (sum). Finally, it returns the total value of all products.
  console.log("All Products:", allProducts);
  console.log("Total Value:", totalValue);

  return (
  
  <div className="min-h-screen bg-gray-50">
    <Sidebar currentPath="/dashboard" />
    <main className="ml-64 p-8">
      {/*Header*/}
      <div className="mb-8">
        <div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-600">Welcome to your Inventory Dashboard!</p>
          </div>
        </div>
      </div>



      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        {/* Key Metrics */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Key Metrics</h2>
          <div className="grid grid-cols-3 gap-6">
            <div className="text-center">
              <BarChart3 className="w-8 h-8 text-blue-600 mx-auto" />
              <div className="text-3xl font-bold text-gray-900 mt-2">{totalProducts}</div>
              <div className="text-sm text-gray-600">Total Products</div>
            </div>

            <TotalValueCard valueEur={totalValue} eurToUsd={eurToUsd} />

            <div className="text-center">
              <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto" />
              <div className="text-3xl font-bold text-gray-900 mt-2">{lowStock}</div>
              <div className="text-sm text-gray-600">Low Stock</div>
            </div>
          </div>
        </div>

        {/* Inventory Overtime (A chart) -- How Many products were added each week */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">New Products Per Week</h2>

          </div>
            <div className="h-48">
              {/* Chart content would go here */}
              {/* Why Below we are puttin the component and logic ? Well to utilize many of the chart lib you need to be inside a clan component, 
              when building inside nextjs it is important to keep abstracting, it to a level, you only keep clan code to clan components and only when
              necessary you can put the logic and data fetching in the parent component and pass it down as props, this way you can keep your components reusable and maintainable.
              */}
              <ProductsChart data={weeklyProductsData} />
            </div>
        </div>

      </div>

      {/* Stock Levels + Efficiency */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <StockLevels
          products={allProducts.map((p) => ({
            id: p.id,
            name: p.name,
            quantity: p.quantity,
            lowStockAt: p.lowStockAt,
          }))}
        />

        {/* Efficiency */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Efficiency</h2>
          <div className="flex flex-col items-center">
            <div
              className="relative w-40 h-40 rounded-full"
              style={{
                background: `conic-gradient(#22c55e 0 ${inStockPct}%, #f59e0b ${inStockPct}% ${inStockPct + lowStockPct}%, #ef4444 ${inStockPct + lowStockPct}% 100%)`,
              }}
            >
              <div className="absolute inset-3 rounded-full bg-white flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-gray-900">{inStockPct}%</span>
                <span className="text-xs text-gray-600">In Stock</span>
              </div>
            </div>
            <div className="mt-6 w-full space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-gray-700">
                  <span className="w-3 h-3 rounded-full bg-green-500" />
                  In Stock
                </span>
                <span className="font-medium text-gray-900">{inStockPct}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-gray-700">
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  Low Stock
                </span>
                <span className="font-medium text-gray-900">{lowStockPct}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-gray-700">
                  <span className="w-3 h-3 rounded-full bg-red-500" />
                  Out of Stock
                </span>
                <span className="font-medium text-gray-900">{outOfStockPct}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>

  );
}
