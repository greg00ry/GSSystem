"use client";
import React, { useState } from "react";

const REPORTS = [
  { key: "low-stock", label: "Niskie stany magazynowe" },
  { key: "expired", label: "Produkty po terminie ważności" },
  { key: "value", label: "Wartość magazynu" },
  { key: "movement-summary", label: "Podsumowanie ruchów (30 dni)" },
];

export default function InventoryReportsPage() {
  const [selected, setSelected] = useState<string>("");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchReport = async (type: string) => {
    setLoading(true);
    setError("");
    setData(null);
    try {
      const res = await fetch(`/api/inventory/reports?type=${type}`);
      if (!res.ok) throw new Error("Błąd pobierania raportu");
      const json = await res.json();
      setData(json);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card-tech max-w-3xl mx-auto mt-8">
      <h2 className="heading-tech mb-4">Raporty magazynowe</h2>
      <div className="flex gap-4 mb-6 flex-wrap">
        {REPORTS.map((r) => (
          <button
            key={r.key}
            className={`btn-tech ${selected === r.key ? "bg-orange-500" : "bg-slate-800 text-slate-100"}`}
            onClick={() => {
              setSelected(r.key);
              fetchReport(r.key);
            }}
          >
            {r.label}
          </button>
        ))}
      </div>
      {loading && <div className="skeleton w-32 h-6" />}
      {error && <div className="text-red-400 bg-red-900/40 rounded px-3 py-2 mt-2">{error}</div>}
      {data && (
        <div className="mt-4">
          <h3 className="font-semibold mb-2 heading-tech text-base">{data.title}</h3>
          {data.items && (
            <table className="table-tech w-full text-sm">
              <thead>
                <tr>
                  {Object.keys(data.items[0] || {}).map((k) => (
                    <th key={k}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.items.map((item: any, idx: number) => (
                  <tr key={idx}>
                    {Object.values(item).map((v, i) => (
                      <td key={i}>{String(v)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {data.summary && (
            <pre className="bg-slate-800/60 text-slate-100 p-2 rounded mt-2 overflow-x-auto">{JSON.stringify(data.summary, null, 2)}</pre>
          )}
          {data.totalValue !== undefined && (
            <div className="mt-2 font-bold text-orange-400">Wartość magazynu: {data.totalValue} zł</div>
          )}
          {data.categoryBreakdown && (
            <pre className="bg-slate-800/60 text-slate-100 p-2 rounded mt-2 overflow-x-auto">{JSON.stringify(data.categoryBreakdown, null, 2)}</pre>
          )}
          {data.totalItems !== undefined && (
            <div className="mt-2">Liczba pozycji: {data.totalItems}</div>
          )}
          {data.totalMovements !== undefined && (
            <div className="mt-2">Liczba ruchów: {data.totalMovements}</div>
          )}
        </div>
      )}
    </div>
  );
}
