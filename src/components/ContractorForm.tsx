import React, { useState } from "react";

async function fetchGUS(nip: string) {
  // Przykładowe publiczne API: https://wl-api.mf.gov.pl/api/search/nip/{nip}?date=YYYY-MM-DD
  // Możesz podmienić na własny endpoint jeśli masz klucz do GUS REGON
  const today = new Date().toISOString().slice(0, 10);
  const res = await fetch(`https://wl-api.mf.gov.pl/api/search/nip/${nip}?date=${today}`);
  if (!res.ok) throw new Error("Nie znaleziono kontrahenta w GUS");
  const data = await res.json();
  if (!data.result || !data.result.subject) throw new Error("Brak danych w GUS");
  return data.result.subject;
}

async function fetchVIES(nip: string) {
  // VIES wymaga podania kodu kraju i numeru VAT (np. PL1234567890)
  const countryCode = nip.slice(0, 2).toUpperCase();
  const vatNumber = nip.slice(2);
  // Użyj proxy lub własnego backendu, bo VIES nie obsługuje CORS (tu demo przez publiczny endpoint)
  const res = await fetch(`https://api.vatcomply.com/vat?vat_number=${countryCode}${vatNumber}`);
  if (!res.ok) throw new Error("Nie znaleziono w VIES lub błąd połączenia");
  const data = await res.json();
  if (!data.valid) throw new Error("NIP nie jest aktywny w VIES");
  return data;
}

export default function ContractorForm({ onAdd, onClose }: { onAdd: (contractor: any) => void, onClose?: () => void }) {
  const [form, setForm] = useState({ name: '', nip: '', address: '', city: '', postalCode: '', country: '' });
  const [msg, setMsg] = useState('');
  const [gusLoading, setGusLoading] = useState(false);
  const [viesMsg, setViesMsg] = useState('');
  const [viesLoading, setViesLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleGus = async () => {
    setMsg('');
    setGusLoading(true);
    try {
      const subject = await fetchGUS(form.nip);
      setForm(f => ({
        ...f,
        name: subject.name || '',
        address: subject.workingAddress || subject.residenceAddress || '',
        city: subject.municipality || '',
        postalCode: subject.postalCode || '',
        country: 'Polska',
      }));
      setMsg('Dane pobrane z GUS!');
    } catch (e: any) {
      setMsg(e.message || 'Błąd pobierania z GUS');
    } finally {
      setGusLoading(false);
    }
  };

  const handleVies = async () => {
    setViesMsg('');
    setViesLoading(true);
    try {
      const data = await fetchVIES(form.nip);
      setViesMsg('NIP aktywny w VIES!');
      setForm(f => ({
        ...f,
        name: data.company_name || f.name,
        address: data.company_address || f.address,
        country: data.country_code || f.country,
      }));
    } catch (e: any) {
      setViesMsg(e.message || 'Błąd sprawdzania w VIES');
    } finally {
      setViesLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const res = await fetch('/api/contractors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg('Kontrahent dodany!');
      onAdd(data);
      setForm({ name: '', nip: '', address: '', city: '', postalCode: '', country: '' });
    } else {
      setMsg(data.error || 'Błąd dodawania kontrahenta');
      console.error('Błąd dodawania kontrahenta:', data);
    }
  };

  return (
    <div className="card-tech max-w-lg mx-auto">
      <h2 className="heading-tech">Dodaj kontrahenta</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Nazwa firmy" className="w-full" required />
        <input type="text" name="nip" value={form.nip} onChange={handleChange} placeholder="NIP" className="w-full" required />
        <input type="text" name="address" value={form.address} onChange={handleChange} placeholder="Adres" className="w-full" />
        <input type="text" name="city" value={form.city} onChange={handleChange} placeholder="Miasto" className="w-full" />
        <input type="text" name="postalCode" value={form.postalCode} onChange={handleChange} placeholder="Kod pocztowy" className="w-full" />
        <input type="text" name="country" value={form.country} onChange={handleChange} placeholder="Kraj" className="w-full" />
        <div className="flex gap-2">
          <button type="button" className="btn-tech bg-blue-700 text-white" onClick={handleGus} disabled={gusLoading}>Pobierz z GUS</button>
          <button type="button" className="btn-tech bg-yellow-700 text-white" onClick={handleVies} disabled={viesLoading}>Sprawdź w VIES</button>
        </div>
        {gusLoading && <div className="text-xs text-blue-400">Ładowanie danych z GUS...</div>}
        {msg && <div className="mt-2 text-green-400 font-semibold">{msg}</div>}
        {viesLoading && <div className="text-xs text-yellow-400">Ładowanie danych z VIES...</div>}
        {viesMsg && <div className="mt-2 text-yellow-400 font-semibold">{viesMsg}</div>}
        <div className="flex gap-2 mt-4">
          <button type="submit" className="btn-tech w-full">Dodaj kontrahenta</button>
          <button type="button" className="btn-tech bg-slate-700 text-orange-200 w-full" onClick={onClose}>Anuluj</button>
        </div>
      </form>
    </div>
  );
}
