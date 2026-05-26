"use client";

import { ArrowUpDown } from "lucide-react";
import { useMemo, useState } from "react";

type Product = {
  id: string;
  name: string;
  quantity: number;
  lowStockAt: number | null;
};

export default function StockLevels({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [lowFirst, setLowFirst] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = q
      ? products.filter((p) => p.name.toLowerCase().includes(q))
      : products;
    if (lowFirst) {
      list = [...list].sort((a, b) => a.quantity - b.quantity);
    }
    return list;
  }, [products, query, lowFirst]);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="text-lg font-semibold text-gray-900 whitespace-nowrap">
          Stock Levels
        </h2>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name…"
          className="flex-1 max-w-md px-3 py-1.5 text-sm text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500 placeholder:text-gray-600"
        />
        <div className="relative group flex-shrink-0">
          <button
            type="button"
            onClick={() => setLowFirst((v) => !v)}
            aria-label={lowFirst ? "Default order" : "Sort by low stock first"}
            className="flex items-center justify-center w-8 h-8 rounded-full bg-black text-white hover:bg-zinc-800 transition-colors"
          >
            <ArrowUpDown className="w-4 h-4" />
          </button>
          <span className="pointer-events-none absolute top-full right-0 mt-2 px-2 py-1 text-xs whitespace-nowrap rounded-md bg-black text-white opacity-0 group-hover:opacity-100 transition-opacity z-10">
            {lowFirst ? "Switch to default order" : "Switch to low stock first"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 px-3 pb-2 text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
        <div>Product Name</div>
        <div className="text-right">Quantity</div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        <div className="space-y-2 pt-2">
          {visible.length === 0 ? (
            <div className="text-sm text-gray-500 text-center py-6">
              No products match your search.
            </div>
          ) : (
            visible.map((product) => {
              const threshold = product.lowStockAt ?? 5;
              const level =
                product.quantity === 0
                  ? 0
                  : product.quantity <= threshold
                    ? 1
                    : 2;
              const bgColors = ["bg-red-600", "bg-yellow-600", "bg-green-600"];
              const textColors = [
                "text-red-600",
                "text-yellow-600",
                "text-green-600",
              ];
              return (
                <div
                  key={product.id}
                  className="grid grid-cols-2 items-center p-3 rounded-lg bg-gray-50"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div
                      className={`w-3 h-3 rounded-full flex-shrink-0 ${bgColors[level]}`}
                    />
                    <span className="text-sm font-medium text-gray-900 truncate">
                      {product.name}
                    </span>
                  </div>
                  <div
                    className={`text-sm font-medium text-right ${textColors[level]}`}
                  >
                    {product.quantity} units
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
