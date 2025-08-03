"use client";
import React, { useEffect, useState } from "react";

export default function MMinusPage() {
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [warehouseId, setWarehouseId] = useState("");
  const [itemId, setItemId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [desc, setDesc] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/warehouses").then(r => r.json()).then(setWarehouses);
    fetch("/api/inventory").then(r => r.json()).then(setItems);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(""); setError("");
    try {
      const res = await fetch("/api/inventory/movements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId,
          type: "OUT",
          quantity: Number(quantity),
          fromWarehouseId: warehouseId,
          reason: desc,
          userId: "system"
        })
      });
      if (!res.ok) throw new Error("Błąd zapisu dokumentu M-");
      setSuccess("Dokument M- wygenerowany!");
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="card-tech max-w-xl mx-auto mt-8">
      <h2 className="heading-tech mb-4">Generowanie dokumentu M-</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label-tech">Magazyn źródłowy:</label>
          <select value={warehouseId} onChange={e => setWarehouseId(e.target.value)} className="border p-2 rounded w-full bg-slate-900 text-slate-100" required>
            <option value="">-- wybierz magazyn --</option>
            {warehouses.map(w => <option key={w._id} value={w._id}>{w.name} ({w.location})</option>)}
          </select>
        </div>
        <div>
          <label className="label-tech">Pozycja:</label>
          <select value={itemId} onChange={e => setItemId(e.target.value)} className="border p-2 rounded w-full bg-slate-900 text-slate-100" required>
            <option value="">-- wybierz pozycję --</option>
            {items.map(i => <option key={i._id} value={i._id}>{i.name} ({i.code})</option>)}
          </select>
        </div>
        <div>
          <label className="label-tech">Ilość:</label>
          <input type="number" min={1} value={quantity} onChange={e => setQuantity(Number(e.target.value))} className="border p-2 rounded w-full bg-slate-900 text-slate-100" required />
        </div>
        <div>
          <label className="label-tech">Opis / powód:</label>
          <input type="text" value={desc} onChange={e => setDesc(e.target.value)} className="border p-2 rounded w-full bg-slate-900 text-slate-100" />
        </div>
        <button type="submit" className="btn-tech">Generuj dokument M-</button>
      </form>
      {success && <div className="text-green-400 bg-green-900/40 rounded px-3 py-2 mt-4">{success}</div>}
      {error && <div className="text-red-400 bg-red-900/40 rounded px-3 py-2 mt-4">{error}</div>}
    </div>
  );
}
