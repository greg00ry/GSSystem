import React, { useEffect, useState } from 'react';

export default function DocumentsTab() {
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isPrivileged, setIsPrivileged] = useState(false);
  const [userRole, setUserRole] = useState('');
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);
  const [contractor, setContractor] = useState<any | null>(null);
  const [warehouse, setWarehouse] = useState<any | null>(null);

  const readRole = () => {
    const role = localStorage.getItem('role') || '';
    setUserRole(role);
    setIsPrivileged(role === 'admin' || role === 'manager');
  };

  // Pobieranie dokumentów z nowego endpointu
  useEffect(() => {
    fetch('/api/inventory/documents')
      .then(res => res.json())
      .then(data => {
        setDocs(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Błąd pobierania dokumentów');
        setLoading(false);
      });
    readRole();
  }, []);

  useEffect(() => {
    const interval = setInterval(readRole, 1000);
    return () => clearInterval(interval);
  }, []);

  // Pobierz kontrahenta i magazyn do podglądu
  useEffect(() => {
    if (previewDoc) {
      setContractor(null); setWarehouse(null);
      if (previewDoc.contractorId) {
        fetch(`/api/contractors?contractorId=${previewDoc.contractorId}`)
          .then(res => res.json())
          .then(data => setContractor(Array.isArray(data) ? data[0] : data));
      }
      if (previewDoc.warehouseId) {
        fetch(`/api/warehouses`)
          .then(res => res.json())
          .then(data => setWarehouse(Array.isArray(data) ? data.find((w: any) => w._id === previewDoc.warehouseId) : null));
      }
    }
  }, [previewDoc]);

  // Księgowanie dokumentu (nowy model)
  const handlePost = async (id: string) => {
    if (!window.confirm('Czy na pewno zaksięgować dokument?')) return;
    const res = await fetch('/api/inventory/documents', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, userId: userRole })
    });
    if (res.ok) {
      setDocs(docs => docs.map(d => d._id === id ? { ...d, status: 'posted' } : d));
      // Automatyczne odświeżenie dokumentów po księgowaniu
      fetch('/api/inventory/documents')
        .then(res => res.json())
        .then(data => setDocs(data));
    }
    else {
      let msg = 'Błąd księgowania';
      try {
        const err = await res.json();
        if (err?.error) msg += `: ${err.error}`;
        if (err?.details) msg += `\n${err.details}`;
      } catch {}
      alert(msg);
    }
  };

  // Usuwanie dokumentu (nowy model)
  const handleDelete = async (id: string) => {
    if (!window.confirm('Czy na pewno usunąć dokument?')) return;
    const res = await fetch('/api/inventory/documents', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, userId: userRole })
    });
    if (res.ok) setDocs(docs => docs.filter(d => d._id !== id));
    else {
      let msg = 'Błąd usuwania';
      try { const err = await res.json(); msg = err.error + (err.details ? ': ' + err.details : ''); } catch {}
      alert(msg);
    }
  };

  return (
    <div className="card-tech mt-4 animate-fade-in" tabIndex={0} aria-label="Dokumenty magazynowe">
      <h3 className="heading-tech">Dokumenty magazynowe</h3>
      <div className="mb-2 text-xs text-slate-400">
        Aktualna rola: <b>{userRole || 'brak'}</b>
        <button className="ml-2 px-2 py-1 bg-slate-700 rounded text-orange-300 hover:bg-slate-600" onClick={readRole}>Odczytaj rolę ponownie</button>
      </div>
      {(!userRole || !isPrivileged) && (
        <div className="text-orange-400 mb-2">
          Aby księgować lub usuwać dokumenty, ustaw swoją rolę na <b>admin</b> lub <b>manager</b>.<br />
          <span className="text-xs">W konsoli przeglądarki wpisz:<br /><code>localStorage.setItem('role', 'admin')</code> lub <code>localStorage.setItem('role', 'manager')</code> i odśwież stronę.</span>
        </div>
      )}
      {loading && <div>Ładowanie...</div>}
      {error && <div className="text-red-400">{error}</div>}
      {!loading && !error && (
        <div className="overflow-x-auto">
          <table className="table-tech">
            <thead>
              <tr>
                <th>Data</th>
                <th>Typ</th>
                <th>Użytkownik</th>
                <th>Powód</th>
                <th>Nr dokumentu</th>
                <th>Status</th>
                <th>Podgląd</th>
                {isPrivileged && <th>Akcje</th>}
              </tr>
            </thead>
            <tbody>
              {docs.map((doc, idx) => (
                <tr key={doc._id || idx}>
                  <td>{new Date(doc.createdAt).toLocaleString()}</td>
                  <td>{doc.type}</td>
                  <td>{doc.userId}</td>
                  <td>{doc.reason}</td>
                  <td>{doc.documentNumber || '-'}</td>
                  <td>{doc.status || '-'}</td>
                  <td>
                    <button className="btn-tech bg-slate-700" onClick={() => setPreviewDoc(doc)}>Podgląd</button>
                  </td>
                  {isPrivileged && (
                    <td>
                      {(doc.status === 'draft' || !doc.status) && (
                        <>
                          <button className="btn-tech bg-green-700 mr-2" onClick={() => handlePost(doc._id)}>Księguj</button>
                          <button className="btn-tech bg-red-700" onClick={() => handleDelete(doc._id)}>Usuń</button>
                        </>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {/* Modal podglądu dokumentu */}
      {previewDoc && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-lg p-6 max-w-2xl w-full shadow-lg relative animate-fade-in">
            <button className="absolute top-2 right-2 text-orange-400 text-2xl" onClick={() => setPreviewDoc(null)}>&times;</button>
            <h2 className="heading-tech mb-2">Podgląd dokumentu</h2>
            <div className="mb-2 text-xs text-slate-400">ID: {previewDoc._id}</div>
            <div><b>Numer:</b> {previewDoc.documentNumber || '-'}</div>
            <div><b>Typ:</b> {previewDoc.type}</div>
            <div><b>Status:</b> {previewDoc.status || '-'}</div>
            <div><b>Data:</b> {new Date(previewDoc.createdAt).toLocaleString()}</div>
            <div><b>Magazyn:</b> {warehouse ? `${warehouse.name} (${warehouse.location})` : previewDoc.warehouseId}</div>
            <div><b>Kontrahent:</b> {contractor ? `${contractor.name} (${contractor.nip})` : previewDoc.contractorId}</div>
            <div><b>Powód:</b> {previewDoc.reason}</div>
            <div><b>Powiązany dokument:</b> {previewDoc.relatedDocumentType || '-'} {previewDoc.relatedDocumentNumber && `(${previewDoc.relatedDocumentNumber})`}</div>
            <div><b>Sposób płatności:</b> {previewDoc.paymentMethod || '-'}</div>
            <div className="mt-4">
              <h4 className="font-semibold mb-2">Pozycje dokumentu</h4>
              <table className="w-full text-xs border">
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
                  </tr>
                </thead>
                <tbody>
                  {previewDoc.items && previewDoc.items.map((it: any, idx: number) => (
                    <tr key={idx}>
                      <td className="border p-1">{it.name}</td>
                      <td className="border p-1">{it.code}</td>
                      <td className="border p-1">{it.quantity}</td>
                      <td className="border p-1">{it.unitPrice.toFixed(2)}</td>
                      <td className="border p-1">{it.vatRate}</td>
                      <td className="border p-1">{it.netto.toFixed(2)}</td>
                      <td className="border p-1">{it.vat.toFixed(2)}</td>
                      <td className="border p-1">{it.brutto.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="font-bold bg-gray-50">
                    <td className="border p-1" colSpan={5}>Suma</td>
                    <td className="border p-1">{previewDoc.items?.reduce((sum: number, it: any) => sum + it.netto, 0).toFixed(2)}</td>
                    <td className="border p-1">{previewDoc.items?.reduce((sum: number, it: any) => sum + it.vat, 0).toFixed(2)}</td>
                    <td className="border p-1">{previewDoc.items?.reduce((sum: number, it: any) => sum + it.brutto, 0).toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
