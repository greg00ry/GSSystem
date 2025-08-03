"use client";
import React, { useState, useEffect } from 'react';
import InventoryManager, { InventoryItem } from '../../components/InventoryManager';
import DocumentsTab from './DocumentsTab';

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState('inventory');

  useEffect(() => {
    fetch('/api/inventory')
      .then(res => res.json())
      .then(data => setInventory(data));
  }, []);

  const handleAddInventory = async (item: InventoryItem) => {
    const res = await fetch('/api/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (res.ok) {
      const newItem = await res.json();
      setInventory(prev => [...prev, newItem]);
    }
  };

  const handleDeleteInventory = async (index: number) => {
    const item = inventory[index];
    if (!item || !(item as any)._id) return;
    const res = await fetch('/api/inventory', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: (item as any)._id }),
    });
    if (res.ok) {
      setInventory(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleUpdateInventory = async (index: number, item: InventoryItem) => {
    if (!(item as any)._id) return;
    const res = await fetch('/api/inventory', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: (item as any)._id, ...item }),
    });
    if (res.ok) {
      const updatedItem = await res.json();
      setInventory(prev => prev.map((it, i) => (i === index ? updatedItem : it)));
    }
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editItem) return;
    const { name, value } = e.target;
    setEditItem({ ...editItem, [name]: name === 'quantity' ? Number(value) : value });
  };
  const handleEditSave = () => {
    if (editIndex !== null && editItem) {
      handleUpdateInventory(editIndex, editItem);
      setEditItem(null);
      setEditIndex(null);
    }
  };
  const closeEditModal = () => {
    setEditItem(null);
    setEditIndex(null);
  };

  return (
    <div className="max-w-4xl mx-auto mt-8">
      <div className="flex gap-2 mb-6">
        <button onClick={() => setActiveTab('pz')} className={`btn-tech rounded-t-none ${activeTab === 'pz' ? 'bg-orange-500' : 'bg-slate-800 text-slate-100'}`}>Wystaw dokument</button>
        <button onClick={() => setActiveTab('inventory')} className={`btn-tech rounded-t-none ${activeTab === 'inventory' ? 'bg-orange-500' : 'bg-slate-800 text-slate-100'}`}>Stan magazynowy</button>
        <button onClick={() => setActiveTab('reports')} className={`btn-tech rounded-t-none ${activeTab === 'reports' ? 'bg-orange-500' : 'bg-slate-800 text-slate-100'}`}>Raporty magazynowe</button>
        <button onClick={() => setActiveTab('documents')} className={`btn-tech rounded-t-none ${activeTab === 'documents' ? 'bg-orange-500' : 'bg-slate-800 text-slate-100'}`}>Dokumenty magazynowe</button>
      </div>
      <div className="card-tech">
        {activeTab === 'pz' && (
          <div className="flex flex-col gap-3 items-center py-6">
            <h3 className="heading-tech mb-2">Wybierz typ dokumentu do wystawienia</h3>
            <button className="btn-tech w-full max-w-xs" onClick={() => window.location.href = '/inventory/pz'}>PZ – Przyjęcie zewnętrzne</button>
            <button className="btn-tech w-full max-w-xs" onClick={() => window.location.href = '/inventory/wz'}>WZ – Wydanie zewnętrzne</button>
            <button className="btn-tech w-full max-w-xs" onClick={() => window.location.href = '/inventory/mplus'}>M+ – Przesunięcie przyjęcie</button>
            <button className="btn-tech w-full max-w-xs" onClick={() => window.location.href = '/inventory/mminus'}>M- – Przesunięcie wydanie</button>
          </div>
        )}
        {activeTab === 'inventory' && <InventoryManager items={inventory} onAdd={handleAddInventory} onUpdate={handleUpdateInventory} onDelete={handleDeleteInventory} />}
        {activeTab === 'reports' && <div>Raporty magazynowe (do zaimplementowania)</div>}
        {activeTab === 'documents' && <DocumentsTab />}
      </div>
      {/* Modal edycji */}
      {editItem && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="card-tech w-full max-w-md">
            <h3 className="heading-tech mb-4 text-lg">Edytuj pozycję</h3>
            <div className="space-y-2">
              <input
                type="text"
                name="name"
                value={editItem.name}
                onChange={handleEditChange}
                className="border p-2 rounded w-full bg-slate-900 text-slate-100"
                required
              />
              <input
                type="number"
                name="quantity"
                value={editItem.quantity}
                onChange={handleEditChange}
                className="border p-2 rounded w-full bg-slate-900 text-slate-100"
                min={0}
                required
              />
              <input
                type="text"
                name="location"
                value={editItem.location}
                onChange={handleEditChange}
                className="border p-2 rounded w-full bg-slate-900 text-slate-100"
                required
              />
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
