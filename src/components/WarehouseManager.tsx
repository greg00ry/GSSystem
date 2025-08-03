import React, { useState, useEffect } from "react";

export default function WarehouseManager() {
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [form, setForm] = useState({ name: "", location: "", description: "" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/warehouses").then(r => r.json()).then(setWarehouses);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    // Pobierz token z localStorage
    const user = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    const token = user ? JSON.parse(user).token : null;
    try {
      const res = await fetch("/api/warehouses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setMsg("Magazyn dodany!");
        setForm({ name: "", location: "", description: "" });
        fetch("/api/warehouses").then(r => r.json()).then(setWarehouses);
      } else {
        setMsg(data.error || "Błąd dodawania magazynu");
      }
    } catch (err) {
      setMsg("Błąd sieci lub serwera");
    }
  };

  return (
    <div className="card-tech mb-8">
      <h3 className="heading-tech">Dodaj magazyn</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Nazwa magazynu" className="w-full" required />
        <input type="text" name="location" value={form.location} onChange={handleChange} placeholder="Lokalizacja" className="w-full" required />
        <input type="text" name="description" value={form.description} onChange={handleChange} placeholder="Opis (opcjonalnie)" className="w-full" />
        <button type="submit" className="btn-tech w-full">Dodaj magazyn</button>
      </form>
      {msg && <div className="mt-4 text-green-400 font-semibold">{msg}</div>}
      <hr className="my-8 border-slate-700/40" />
      <h3 className="heading-tech">Lista magazynów</h3>
      <ul className="space-y-2">
        {warehouses.map(w => (
          <li key={w._id} className="border-b border-slate-700/40 pb-2 text-slate-100"><b>{w.name}</b> ({w.location}) {w.description && <span className="text-xs text-slate-400">- {w.description}</span>}</li>
        ))}
      </ul>
    </div>
  );
}
