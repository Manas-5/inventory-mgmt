"use client";

import { DollarSign, Euro } from "lucide-react";
import { useState } from "react";

export default function TotalValueCard({
  valueEur,
  eurToUsd,
}: {
  valueEur: number;
  eurToUsd: number;
}) {
  const [currency, setCurrency] = useState<"EUR" | "USD">("EUR");
  const display = currency === "EUR" ? valueEur : valueEur * eurToUsd;
  const Icon = currency === "EUR" ? Euro : DollarSign;

  return (
    <div className="text-center">
      <Icon className="w-8 h-8 text-green-600 mx-auto" />
      <div className="text-3xl font-bold text-gray-900 mt-2">
        {display.toFixed(0)}
      </div>
      <div className="text-sm text-gray-600">Total Value</div>
      <button
        type="button"
        onClick={() => setCurrency((c) => (c === "EUR" ? "USD" : "EUR"))}
        className="text-xs text-blue-600 hover:underline mt-1"
      >
        Show in {currency === "EUR" ? "USD" : "EUR"}
      </button>
    </div>
  );
}
