"use client";
import React, { useState, useEffect } from 'react';
import ServiceRequestForm, { ServiceRequestData } from '../../components/ServiceRequestForm';
import Lista, { ListaColumn, ListaAction } from '../../components/Lista';
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const statusLabels: Record<string, string> = {
  new: 'Nowe',
  in_progress: 'W trakcie',
  done: 'Wykonane',
  closed: 'Zamknięte',
};

export default function ServiceRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editItem, setEditItem] = useState<any | null>(null);
  const [status, setStatus] = useState('');
  const [buildingFilter, setBuildingFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);

  // Fetch service requests from API
  useEffect(() => {
    fetchRequests();
  }, [status, buildingFilter]);

  async function fetchRequests() {
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (buildingFilter) params.append('building', buildingFilter);
    const res = await fetch(`/api/servicerequests?${params.toString()}`);
    const data = await res.json();
    setRequests(data);
    setLoading(false);
  }

  // Add new service request
  const handleServiceRequestSubmit = async (data: ServiceRequestData) => {
    const res = await fetch('/api/servicerequests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const newRequest = await res.json();
      setRequests(prev => [newRequest, ...prev]);
      alert('Zgłoszenie zostało dodane!');
    }
  };

  // Edit modal handlers
  const openEditModal = (idx: number) => {
    setEditIndex(idx);
    setEditItem({ ...requests[idx] });
  };
  const closeEditModal = () => {
    setEditIndex(null);
    setEditItem(null);
  };
  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    if (!editItem) return;
    const { name, value } = e.target;
    setEditItem({ ...editItem, [name]: value });
  };
  const handleEditSave = async () => {
    if (editIndex !== null && editItem && editItem._id) {
      const itemToSave = { ...editItem };
      if (itemToSave.status === 'open') itemToSave.status = 'new';
      const res = await fetch('/api/servicerequests', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: itemToSave._id, ...itemToSave }),
      });
      if (res.ok) {
        const updated = await res.json();
        setRequests(prev => prev.map((it, i) => (i === editIndex ? updated : it)));
        closeEditModal();
      }
    }
  };

  const handleDeleteRequest = async (id: string) => {
    if (!window.confirm('Czy na pewno chcesz usunąć zgłoszenie?')) return;
    const res = await fetch('/api/servicerequests', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setRequests(prev => prev.filter(r => r._id !== id));
      alert('Zgłoszenie zostało usunięte.');
    } else {
      alert('Błąd usuwania zgłoszenia.');
    }
  };

  // Kolumny do listy zgłoszeń
  const columns: ListaColumn<any>[] = [
    { key: 'title', label: 'Tytuł' },
    { key: 'building', label: 'Budynek' },
    { key: 'priority', label: 'Priorytet' },
    { key: 'status', label: 'Status', render: (row) => statusLabels[row.status] },
    { key: 'technicianId', label: 'Technik', render: (row) => row?.technicianId ? 'Przypisany' : '-' },
    { key: 'serviceProtocolId', label: 'Protokół', render: (row) => row?.serviceProtocolId ? <a href={`/przeglady/${row.serviceProtocolId}`} className="text-orange-400 underline">Podgląd</a> : '-' },
    { key: 'rwDocumentId', label: 'RW', render: (row) => row?.rwDocumentId ? <a href={`/inventory/rw/${row.rwDocumentId}`} className="text-orange-400 underline">Podgląd</a> : '-' },
  ];

  // Akcje do listy zgłoszeń
  const actions: ListaAction<any>[] = [
    {
      label: 'Szczegóły',
      onClick: (row) => {
        window.location.href = `/servicerequests/${row._id}`;
      },
      className: 'bg-orange-600 text-white px-2 py-1 rounded',
    },
    {
      label: 'Usuń',
      onClick: (row) => handleDeleteRequest(row._id),
      className: 'bg-red-600 text-white px-2 py-1 rounded',
    },
    {
      label: 'Edytuj',
      onClick: (row) => {
        const idx = requests.findIndex(r => r._id === row._id);
        setEditIndex(idx);
        setEditItem(row);
      },
      className: 'bg-blue-600 text-white px-2 py-1 rounded',
    },
  ];

  useEffect(() => {
    fetch('/api/users').then(res => res.json()).then(setUsers);
    fetch('/api/inventory').then(res => res.json()).then(setInventory);
  }, []);

  return (
    <div className="max-w-5xl mx-auto mt-8 space-y-8">
      <ServiceRequestForm onSubmit={handleServiceRequestSubmit} />
      <div className="flex gap-4 mb-4">
        <select value={status} onChange={e => setStatus(e.target.value)} className="border rounded px-2 py-1">
          <option value="">Wszystkie statusy</option>
          <option value="new">Nowe</option>
          <option value="in_progress">W trakcie</option>
          <option value="done">Wykonane</option>
          <option value="closed">Zamknięte</option>
        </select>
        <input value={buildingFilter} onChange={e => setBuildingFilter(e.target.value)} placeholder="Budynek" className="border rounded px-2 py-1" />
      </div>
      <div className="card-tech">
        <h2 className="heading-tech mb-2">Lista zgłoszeń</h2>
        {loading ? (
          <div>Ładowanie...</div>
        ) : (
          <Lista
            data={requests}
            columns={columns}
            actions={actions.map(a => ({ ...a, className: 'btn-tech px-2 py-1' }))}
            rowKey={row => row._id || row.title}
          />
        )}
      </div>
      {/* Modal */}
      {editItem && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="card-tech w-full max-w-xl max-h-[80vh] overflow-y-auto p-6 mr-8 md:mr-16 md:max-w-lg">
            <h3 className="heading-tech mb-4 text-lg">Edytuj zgłoszenie</h3>
            <div className="space-y-2">
              <input
                type="text"
                name="title"
                value={editItem.title}
                onChange={handleEditChange}
                className="border p-2 rounded w-full bg-slate-900 text-slate-100"
                required
              />
              <textarea
                name="description"
                value={editItem.description}
                onChange={handleEditChange}
                className="border p-2 rounded w-full bg-slate-900 text-slate-100"
                required
              />
              <input
                type="text"
                name="building"
                value={editItem.building}
                onChange={handleEditChange}
                className="border p-2 rounded w-full bg-slate-900 text-slate-100"
                required
              />
              <select
                name="priority"
                value={editItem.priority}
                onChange={handleEditChange}
                className="border p-2 rounded w-full bg-slate-900 text-slate-100"
                required
              >
                <option value="">-- wybierz priorytet --</option>
                <option value="niski">Niski</option>
                <option value="średni">Średni</option>
                <option value="wysoki">Wysoki</option>
              </select>
              <select
                name="technicianId"
                value={editItem.technicianId || ''}
                onChange={handleEditChange}
                className="border p-2 rounded w-full bg-slate-900 text-slate-100"
              >
                <option value="">-- wybierz technika --</option>
                {users.map(u => (
                  <option key={u._id} value={u._id}>{u.username} ({u.role})</option>
                ))}
              </select>
              <div className="flex gap-2">
                <div className="w-1/2">
                  <label className="text-xs">Czas rozpoczęcia</label>
                  <ReactDatePicker
                    selected={editItem.startDate ? new Date(editItem.startDate) : null}
                    onChange={(date: Date | null) => setEditItem({ ...editItem, startDate: date })}
                    showTimeSelect
                    dateFormat="Pp"
                    className="border p-2 rounded w-full bg-slate-900 text-slate-100"
                  />
                </div>
                <div className="w-1/2">
                  <label className="text-xs">Czas zakończenia</label>
                  <ReactDatePicker
                    selected={editItem.endDate ? new Date(editItem.endDate) : null}
                    onChange={(date: Date | null) => setEditItem({ ...editItem, endDate: date })}
                    showTimeSelect
                    dateFormat="Pp"
                    className="border p-2 rounded w-full bg-slate-900 text-slate-100"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs">Użyte materiały</label>
                <div className="space-y-1">
                  {(editItem.materials || []).map((mat: any, idx: number) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <select
                        value={mat.itemId || ''}
                        onChange={e => {
                          const itemId = e.target.value;
                          setEditItem({
                            ...editItem,
                            materials: editItem.materials.map((m: any, i: number) => i === idx ? { ...m, itemId } : m)
                          });
                        }}
                        className="border p-2 rounded bg-slate-900 text-slate-100"
                      >
                        <option value="">-- wybierz materiał --</option>
                        {inventory.map(inv => (
                          <option key={inv._id} value={inv._id}>{inv.name} ({inv.code})</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        value={mat.quantity || 1}
                        onChange={e => {
                          const quantity = Number(e.target.value);
                          setEditItem({
                            ...editItem,
                            materials: editItem.materials.map((m: any, i: number) => i === idx ? { ...m, quantity } : m)
                          });
                        }}
                        className="border p-2 rounded w-20 bg-slate-900 text-slate-100"
                      />
                      <button type="button" onClick={() => setEditItem({ ...editItem, materials: editItem.materials.filter((_: any, i: number) => i !== idx) })} className="text-red-400">Usuń</button>
                    </div>
                  ))}
                  <button type="button" onClick={() => setEditItem({ ...editItem, materials: [...(editItem.materials || []), { itemId: '', quantity: 1 }] })} className="btn-tech bg-orange-600 mt-2">Dodaj materiał</button>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={closeEditModal} className="btn-tech bg-slate-700 hover:bg-slate-600">Anuluj</button>
              <button onClick={handleEditSave} className="btn-tech">Zapisz</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
