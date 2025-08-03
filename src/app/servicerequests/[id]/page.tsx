"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';

const statusLabels: Record<string, string> = {
  new: 'Nowe',
  in_progress: 'W trakcie',
  done: 'Wykonane',
  closed: 'Zamknięte',
};

export default function ServiceRequestDetails() {
  const { id } = useParams();
  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showProtocolModal, setShowProtocolModal] = useState(false);
  const [showRWModal, setShowRWModal] = useState(false);
  const [protocolNotes, setProtocolNotes] = useState('');
  const [rwItems, setRWItems] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    async function fetchRequest() {
      try {
        const res = await axios.get(`/api/servicerequests?id=${id}`);
        setRequest(res.data[0]);
      } catch (e) {
        setError('Błąd ładowania zgłoszenia');
      } finally {
        setLoading(false);
      }
    }
    fetchRequest();
  }, [id]);

  if (loading) return <div className="p-8">Ładowanie...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;
  if (!request) return <div className="p-8">Nie znaleziono zgłoszenia</div>;

  async function handleGenerateProtocol() {
    setActionLoading(true);
    try {
      const res = await axios.post('/api/przeglady', {
        type: 'serwis',
        date: new Date().toISOString(),
        inspector: 'Technik',
        location: request.building,
        notes: protocolNotes,
        serviceRequestId: request._id,
      });
      // Aktualizuj zgłoszenie o powiązanie
      await axios.put('/api/servicerequests', {
        id: request._id,
        serviceProtocolId: res.data._id,
      });
      window.location.reload();
    } catch (e) {
      alert('Błąd generowania protokołu');
    } finally {
      setActionLoading(false);
      setShowProtocolModal(false);
    }
  }

  async function handleGenerateRW() {
    setActionLoading(true);
    try {
      const res = await axios.post('/api/inventory/documents', {
        type: 'OUT',
        warehouseId: 'RW',
        items: JSON.parse(rwItems), // [{itemId, name, code, quantity, ...}]
        serviceProtocolId: request.serviceProtocolId,
        userId: 'Technik',
      });
      await axios.put('/api/servicerequests', {
        id: request._id,
        rwDocumentId: res.data._id,
      });
      window.location.reload();
    } catch (e) {
      alert('Błąd generowania RW. Upewnij się, że format pozycji jest poprawny.');
    } finally {
      setActionLoading(false);
      setShowRWModal(false);
    }
  }

  async function handleStatusChange(newStatus: string) {
    setActionLoading(true);
    try {
      await axios.put('/api/servicerequests', {
        id: request._id,
        status: newStatus,
      });
      window.location.reload();
    } catch (e) {
      alert('Błąd zmiany statusu');
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white/10 rounded-xl shadow-lg backdrop-blur-md text-white">
      <h1 className="text-2xl font-bold mb-2">Szczegóły zgłoszenia</h1>
      <div className="mb-4">
        <div><b>Tytuł:</b> {request.title}</div>
        <div><b>Opis:</b> {request.description}</div>
        <div><b>Budynek:</b> {request.building}</div>
        <div><b>Priorytet:</b> {request.priority}</div>
        <div><b>Status:</b> {statusLabels[request.status]}</div>
        <div><b>Technik:</b> {request.technicianId ? 'Przypisany' : '-'}</div>
        <div><b>Data realizacji:</b> {request.realizationDate ? new Date(request.realizationDate).toLocaleDateString() : '-'}</div>
        <div><b>Załączniki:</b> {request.attachments?.length ? request.attachments.map((a: string) => <a key={a} href={a} className="text-orange-400 underline mr-2">Plik</a>) : '-'}</div>
      </div>
      <div className="mb-4">
        <h2 className="text-lg font-semibold mb-1">Protokół serwisowy</h2>
        {request.serviceProtocolId ? (
          <Link href={`/przeglady/${request.serviceProtocolId}`} className="text-orange-400 underline">Podgląd protokołu</Link>
        ) : (
          <button className="btn-tech" onClick={() => setShowProtocolModal(true)}>Generuj protokół</button>
        )}
      </div>
      <div className="mb-4">
        <h2 className="text-lg font-semibold mb-1">Dokument RW</h2>
        {request.rwDocumentId ? (
          <Link href={`/inventory/rw/${request.rwDocumentId}`} className="text-orange-400 underline">Podgląd RW</Link>
        ) : (
          <button className="btn-tech" onClick={() => setShowRWModal(true)} disabled={!request.serviceProtocolId}>Generuj RW</button>
        )}
      </div>
      <div className="flex gap-4 mt-6">
        {request.status !== 'closed' && (
          <button className="btn-tech bg-green-600" onClick={() => handleStatusChange('done')}>Oznacz jako wykonane</button>
        )}
        {request.status !== 'closed' && (
          <button className="btn-tech bg-gray-600" onClick={() => handleStatusChange('closed')}>Zamknij zgłoszenie</button>
        )}
      </div>
      {/* Modal protokołu */}
      {showProtocolModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-slate-900 p-6 rounded-xl w-full max-w-md">
            <h3 className="text-lg mb-2">Generuj protokół serwisowy</h3>
            <textarea value={protocolNotes} onChange={e => setProtocolNotes(e.target.value)} placeholder="Notatki do protokołu" className="w-full p-2 rounded mb-4" />
            <div className="flex gap-2 justify-end">
              <button className="btn-tech" onClick={() => setShowProtocolModal(false)}>Anuluj</button>
              <button className="btn-tech bg-orange-600" onClick={handleGenerateProtocol} disabled={actionLoading}>Generuj</button>
            </div>
          </div>
        </div>
      )}
      {/* Modal RW */}
      {showRWModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-slate-900 p-6 rounded-xl w-full max-w-md">
            <h3 className="text-lg mb-2">Generuj dokument RW</h3>
            <textarea value={rwItems} onChange={e => setRWItems(e.target.value)} placeholder='Pozycje w formacie JSON: [{"itemId":"...","name":"...","code":"...","quantity":1,...}]' className="w-full p-2 rounded mb-4" />
            <div className="flex gap-2 justify-end">
              <button className="btn-tech" onClick={() => setShowRWModal(false)}>Anuluj</button>
              <button className="btn-tech bg-orange-600" onClick={handleGenerateRW} disabled={actionLoading || !request.serviceProtocolId}>Generuj</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
