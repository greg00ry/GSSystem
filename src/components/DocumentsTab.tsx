import React, { useEffect, useState } from 'react';

export default function DocumentsTab() {
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/inventory/movements?limit=200')
      .then(res => res.json())
      .then(data => {
        setDocs(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Błąd pobierania dokumentów');
        setLoading(false);
      });
  }, []);

  return (
    <div className="card-tech mt-4 animate-fade-in" tabIndex={0} aria-label="Dokumenty magazynowe">
      <h3 className="heading-tech">Dokumenty magazynowe</h3>
      {loading ? (
        <div className="overflow-x-auto">
          <table className="table-tech">
            <thead>
              <tr>
                <th>Data</th>
                <th>Typ</th>
                <th>Indeks</th>
                <th>Ilość</th>
                <th>Użytkownik</th>
                <th>Powód</th>
                <th>Nr dokumentu</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx}>
                  {Array.from({ length: 7 }).map((_, cidx) => (
                    <td key={cidx}><div className="skeleton-text" /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : error ? (
        <div className="text-red-400">{error}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="table-tech">
            <thead>
              <tr>
                <th>Data</th>
                <th>Typ</th>
                <th>Indeks</th>
                <th>Ilość</th>
                <th>Użytkownik</th>
                <th>Powód</th>
                <th>Nr dokumentu</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((doc, idx) => (
                <tr key={doc._id || idx}>
                  <td>{new Date(doc.createdAt).toLocaleString()}</td>
                  <td>{doc.type}</td>
                  <td>{doc.itemId}</td>
                  <td>{doc.quantity}</td>
                  <td>{doc.userId}</td>
                  <td>{doc.reason}</td>
                  <td>{doc.documentNumber || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
