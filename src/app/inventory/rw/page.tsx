"use client";
import React, { useEffect, useState } from "react";
import ContractorForm from "@/components/ContractorForm";
import { useRouter } from 'next/navigation';

export default function RWPage() {
  const router = useRouter();
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [contractors, setContractors] = useState<any[]>([]);
  const [contractorId, setContractorId] = useState("");
  const [showAddContractor, setShowAddContractor] = useState(false);
  const [desc, setDesc] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [inventory, setInventory] = useState<any[]>([]);
  const [warehouseId, setWarehouseId] = useState("");
  const [item, setItem] = useState({ code: '', quantity: 1, unitPrice: 0, brutto: 0, vatRate: 23, priceType: 'unit' });
  const [items, setItems] = useState<any[]>([]);
  const [priceMode, setPriceMode] = useState<'netto' | 'brutto'>('netto');

  useEffect(() => {
    fetch("/api/warehouses").then(r => r.json()).then(setWarehouses);
    fetch("/api/contractors").then(r => r.json()).then(setContractors);
    fetch("/api/inventory").then(r => r.json()).then(setInventory);
  }, []);

  const handleAddContractor = (contractor: any) => {
    setContractors(prev => [...prev, contractor]);
    setContractorId(contractor._id);
    setShowAddContractor(false);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item.code) return;
    const found = inventory.find((inv: any) => inv.code === item.code);
    if (!found) return;
    let unitPrice = item.unitPrice;
    let brutto = item.brutto;
    setItems(prev => [...prev, { ...found, quantity: item.quantity, unitPrice, brutto, priceType: item.priceType, _id: found._id }]);
    setItem({ code: '', quantity: 1, unitPrice: 0, brutto: 0, vatRate: 23, priceType: 'unit' });
  };

  const handleRemoveItem = (idx: number) => {
    setItems(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(""); setError("");
    if (!warehouseId || !contractorId || items.length === 0) {
      setError("Uzupełnij wszystkie dane i dodaj przynajmniej jedną pozycję!");
      return;
    }
    for (const it of items) {
      if (!it._id || !it.code) {
        setError("Dodaj pozycję z listy indeksów, nie wpisuj ręcznie!");
        return;
      }
    }
    try {
      const docItems = items.map((it: any) => {
        const netto = it.unitPrice * it.quantity;
        const vat = netto * ((it.vatRate ?? 0) / 100);
        const brutto = netto + vat;
        return {
          itemId: it._id,
          name: it.name,
          code: it.code,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          vatRate: it.vatRate ?? 23,
          netto,
          vat,
          brutto
        };
      });
      const res = await fetch("/api/inventory/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "RW",
          warehouseId,
          contractorId,
          items: docItems,
          reason: desc,
          userId: "system"
        })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(`Błąd generowania dokumentu: ${err.error}${err.details ? ': ' + err.details : ''}`);
      }
      setSuccess("Dokument RW wygenerowany! Oczekuje na zaksięgowanie przez administratora.");
      setItems([]); setContractorId(""); setWarehouseId(""); setDesc("");
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleCancel = () => {
    setWarehouseId("");
    setContractorId("");
    setDesc("");
    setItems([]);
    setSuccess("");
    setError("");
    setShowAddContractor(false);
    setItem({ code: '', quantity: 1, unitPrice: 0, brutto: 0, vatRate: 23, priceType: 'unit' });
    router.back();
  };

  return (
    <div className="card-tech max-w-xl mx-auto mt-8">
      <h2 className="heading-tech">Dokument RW (rozchód wewnętrzny)</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label-tech">Magazyn:</label>
          <select value={warehouseId} onChange={e => setWarehouseId(e.target.value)} className="w-full" required>
            <option value="">-- wybierz magazyn --</option>
            {warehouses.map(w => <option key={w._id} value={w._id}>{w.name} ({w.location})</option>)}
          </select>
          <div className="text-xs text-slate-400 mt-1">Wybierz magazyn, z którego następuje rozchód.</div>
        </div>
        <div>
          <label className="label-tech">Odbiorca (np. zgłoszenie):</label>
          <select value={contractorId} onChange={e => setContractorId(e.target.value)} className="w-full" required>
            <option value="">-- wybierz odbiorcę --</option>
            {contractors.map(c => <option key={c._id} value={c._id}>{c.name} ({c.nip})</option>)}
          </select>
          <button type="button" className="ml-2 text-blue-600 underline text-sm" onClick={() => setShowAddContractor(v => !v)}>
            Dodaj nowego odbiorcę
          </button>
          <div className="text-xs text-slate-400 mt-1">Wybierz odbiorcę z listy lub dodaj nowego.</div>
        </div>
        <div>
          <label className="label-tech">Opis / powód rozchodu:</label>
          <input type="text" value={desc} onChange={e => setDesc(e.target.value)} className="border p-2 rounded w-full" />
          <div className="text-xs text-slate-400 mt-1">Możesz dodać dodatkowe informacje lub powód rozchodu (np. numer zgłoszenia).</div>
        </div>
        {/* Dodawanie pozycji */}
        <div className="border-t pt-4 mt-4">
          <h4 className="font-semibold mb-2">Dodaj pozycję</h4>
          <div className="grid grid-cols-4 gap-2">
            <select value={item.code} onChange={e => {
              const code = e.target.value;
              const found = inventory.find((inv: any) => inv.code === code);
              setItem(item => ({
                ...item,
                code,
                vatRate: found?.vatRate ?? 23
              }));
            }} className="border p-2 rounded">
              <option value="">-- wybierz indeks --</option>
              {inventory.map((inv: any) => (
                <option key={inv.code} value={inv.code}>{inv.name} ({inv.code})</option>
              ))}
            </select>
            <input type="number" min={1} placeholder="Ilość" value={item.quantity} onChange={e => setItem({ ...item, quantity: Number(e.target.value) })} className="border p-2 rounded" required />
            <select value={priceMode} onChange={e => setPriceMode(e.target.value as 'netto' | 'brutto')} className="border p-2 rounded">
              <option value="netto">Cena netto</option>
              <option value="brutto">Cena brutto</option>
            </select>
            <select value={item.priceType ?? 'unit'} onChange={e => {
              const priceType = e.target.value as 'unit' | 'total';
              setItem(item => ({ ...item, priceType }));
            }} className="border p-2 rounded">
              <option value="unit">Cena jednostkowa</option>
              <option value="total">Cena zbiorcza</option>
            </select>
            <input type="number" min={0} step="0.01" placeholder="VAT %" value={item.vatRate} className="border p-2 rounded bg-slate-100 opacity-80" required readOnly />
            <div className="text-xs text-slate-400 mt-1 col-span-4">Stawka VAT pobierana jest automatycznie z karty indeksu magazynowego.</div>
          </div>
          {/* Pola ceny netto/brutto zawsze widoczne */}
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div>
              <label className="text-xs">Cena netto</label>
              <input
                type="number"
                min={0}
                step="0.01"
                placeholder={item.priceType === 'total' ? 'Cena netto zbiorcza' : 'Cena netto jednostkowa'}
                value={item.priceType === 'total' ? (item.unitPrice * item.quantity || '') : item.unitPrice}
                onChange={e => {
                  let nettoStr = e.target.value.replace(',', '.');
                  let netto = Number(nettoStr);
                  const vatRate = item.vatRate;
                  if (item.priceType === 'total') {
                    setItem({ ...item, unitPrice: netto / (item.quantity || 1), brutto: (netto / (item.quantity || 1)) * (1 + vatRate / 100) });
                  } else {
                    setItem({ ...item, unitPrice: netto, brutto: netto * (1 + vatRate / 100) });
                  }
                }}
                className={`border p-2 rounded ${priceMode === 'netto' ? '' : 'bg-slate-100 opacity-80'}`}
                required={priceMode === 'netto'}
                readOnly={priceMode !== 'netto'}
                aria-describedby="nettoHelp"
              />
              <div id="nettoHelp" className="text-xs text-slate-400 mt-1">
                {item.priceType === 'total'
                  ? 'Wpisz cenę netto za całą pozycję, cena jednostkowa zostanie wyliczona i pokazana w tabeli.'
                  : priceMode === 'netto'
                    ? 'Wpisz cenę netto za sztukę, brutto wyliczy się automatycznie.'
                    : 'To pole uzupełnia się automatycznie na podstawie ceny brutto.'}
              </div>
            </div>
            <div>
              <label className="text-xs">Cena brutto</label>
              <input
                type="number"
                min={0}
                step="0.01"
                placeholder={item.priceType === 'total' ? 'Cena brutto zbiorcza' : 'Cena brutto jednostkowa'}
                value={item.priceType === 'total' ? (item.brutto * item.quantity ? (item.brutto * item.quantity).toFixed(2) : '') : (item.brutto !== undefined ? Number(item.brutto).toFixed(2) : '')}
                onChange={e => {
                  let bruttoStr = e.target.value.replace(',', '.');
                  let brutto = Number(bruttoStr);
                  const vatRate = item.vatRate;
                  if (item.priceType === 'total') {
                    const unitBrutto = brutto / (item.quantity || 1);
                    setItem({ ...item, brutto: unitBrutto, unitPrice: unitBrutto / (1 + vatRate / 100) });
                  } else {
                    setItem({ ...item, brutto, unitPrice: brutto / (1 + vatRate / 100) });
                  }
                }}
                className={`border p-2 rounded ${priceMode === 'brutto' ? '' : 'bg-slate-100 opacity-80'}`}
                required={priceMode === 'brutto'}
                readOnly={priceMode !== 'brutto'}
                aria-describedby="bruttoHelp"
              />
              <div id="bruttoHelp" className="text-xs text-slate-400 mt-1">
                {item.priceType === 'total'
                  ? 'Wpisz cenę brutto za całą pozycję, cena jednostkowa zostanie wyliczona i pokazana w tabeli.'
                  : priceMode === 'brutto'
                    ? 'Wpisz cenę brutto za sztukę, netto wyliczy się automatycznie.'
                    : 'To pole uzupełnia się automatycznie na podstawie ceny netto.'}
              </div>
            </div>
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Cena netto: <b>{item.unitPrice?.toFixed(2) || '-'} zł</b>, Cena brutto: <b>{item.brutto !== undefined ? Number(item.brutto).toFixed(2) : (item.unitPrice ? (item.unitPrice * (1 + (item.vatRate ?? 23) / 100)).toFixed(2) : '-')} zł</b>
          </div>
          <button type="button" onClick={handleAddItem} className="mt-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Dodaj pozycję</button>
        </div>
        {/* Lista pozycji */}
        {items.length > 0 && (
          <div className="mt-4">
            <h4 className="font-semibold mb-2">Pozycje dokumentu</h4>
            <table className="w-full text-sm border">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-1">Nazwa</th>
                  <th className="border p-1">Kod</th>
                  <th className="border p-1">Ilość</th>
                  <th className="border p-1">Cena jedn. netto</th>
                  <th className="border p-1">VAT (%)</th>
                  <th className="border p-1">Wartość netto</th>
                  <th className="border p-1">Wartość VAT</th>
                  <th className="border p-1">Wartość brutto</th>
                  <th className="border p-1">Usuń</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, idx) => {
                  let netto = it.unitPrice * it.quantity;
                  let vat = netto * ((it.vatRate ?? 0) / 100);
                  let brutto = netto + vat;
                  if (it.priceType === 'total') {
                    netto = it.unitPrice * it.quantity;
                    vat = netto * ((it.vatRate ?? 0) / 100);
                    brutto = netto + vat;
                  }
                  return (
                    <tr key={idx}>
                      <td className="border p-1">{it.name}</td>
                      <td className="border p-1">{it.code}</td>
                      <td className="border p-1">{it.quantity}</td>
                      <td className="border p-1">{it.priceType === 'total' ? (it.unitPrice * it.quantity).toFixed(2) : it.unitPrice.toFixed(2)}</td>
                      <td className="border p-1">{it.vatRate ?? '-'}</td>
                      <td className="border p-1">{netto.toFixed(2)}</td>
                      <td className="border p-1">{vat.toFixed(2)}</td>
                      <td className="border p-1">{brutto.toFixed(2)}</td>
                      <td className="border p-1 text-center"><button type="button" onClick={() => handleRemoveItem(idx)} className="text-red-600 font-bold">×</button></td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="font-bold bg-gray-50">
                  <td className="border p-1" colSpan={5}>Suma</td>
                  <td className="border p-1">{items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0).toFixed(2)}</td>
                  <td className="border p-1">{items.reduce((sum, it) => sum + (it.unitPrice * it.quantity * ((it.vatRate ?? 0) / 100)), 0).toFixed(2)}</td>
                  <td className="border p-1">{items.reduce((sum, it) => sum + (it.unitPrice * it.quantity * (1 + (it.vatRate ?? 0) / 100)), 0).toFixed(2)}</td>
                  <td className="border p-1"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
        <div className="flex gap-2 mt-4">
          <button type="submit" className="btn-tech">Generuj dokument RW</button>
          <button type="button" className="btn-tech bg-slate-800 text-orange-200" onClick={handleCancel}>Anuluj</button>
        </div>
      </form>
      {showAddContractor && (
        <>
          <div className="fixed inset-0 bg-black bg-opacity-40 z-40 flex items-center justify-center">
            <div className="z-50">
              <ContractorForm onAdd={handleAddContractor} onClose={() => setShowAddContractor(false)} />
            </div>
          </div>
        </>
      )}
      {success && <div className="text-green-600 mt-4">{success}</div>}
      {error && <div className="text-red-600 mt-4">{error}</div>}
      <div className="mt-4 text-xs text-slate-400 bg-slate-900 p-2 rounded">
        <b>DEBUG:</b><br />
        Magazyn: {warehouseId || 'brak'}<br />
        Odbiorca: {contractorId || 'brak'}<br />
        Pozycji: {items.length}<br />
        {items.length > 0 && (
          <pre>{JSON.stringify(items, null, 2)}</pre>
        )}
      </div>
    </div>
  );
}
