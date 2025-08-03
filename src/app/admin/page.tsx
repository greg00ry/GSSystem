"use client";
import React, { useState, useEffect } from 'react';
import Lista, { ListaColumn, ListaAction } from '../../components/Lista';
import { useRouter } from 'next/navigation';
import RequireAdmin from '../../components/RequireAdmin';
import WarehouseManager from '../../components/WarehouseManager';
import InventoryManager, { InventoryItem } from '../../components/InventoryManager';

export default function AdminPage() {
  const [form, setForm] = useState({ username: '', password: '', role: 'user' });
  const [message, setMessage] = useState('');
  const [building, setBuilding] = useState({ name: '', address: '' });
  const [buildingMsg, setBuildingMsg] = useState('');
  const [buildings, setBuildings] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [contractors, setContractors] = useState<any[]>([]);
  const [editUser, setEditUser] = useState<any | null>(null);
  const [editUserIndex, setEditUserIndex] = useState<number | null>(null);
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('users');

  // --- Zarządzanie indeksami magazynowymi ---
  const [inventory, setInventory] = useState<InventoryItem[]>([]);

  useEffect(() => {
    fetch('/api/buildings')
      .then(res => res.json())
      .then(data => setBuildings(data));
    fetch('/api/users')
      .then(res => res.json())
      .then(data => setUsers(data));
    fetch('/api/contractors')
      .then(res => res.json())
      .then(data => setContractors(data));
    fetch('/api/inventory')
      .then(res => res.json())
      .then(data => setInventory(data));
    // Sprawdź czy użytkownik jest administratorem
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('user');
      if (user) {
        const parsed = JSON.parse(user);
        setIsAdmin(parsed.role === 'administrator');
      } else {
        setIsAdmin(false);
      }
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleBuildingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBuilding({ ...building, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage('Użytkownik dodany!');
      setForm({ username: '', password: '', role: 'user' });
      fetch('/api/users')
        .then(res => res.json())
        .then(data => setUsers(data));
    } else {
      setMessage(data.error || 'Błąd dodawania użytkownika');
    }
  };

  const handleBuildingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBuildingMsg('');
    const res = await fetch('/api/buildings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(building),
    });
    const data = await res.json();
    if (res.ok) {
      setBuildingMsg('Budynek dodany!');
      setBuilding({ name: '', address: '' });
      // Odśwież listę budynków
      fetch('/api/buildings')
        .then(res => res.json())
        .then(data => setBuildings(data));
    } else {
      setBuildingMsg(data.error || 'Błąd dodawania budynku');
    }
  };

  // Kolumny do listy budynków
  const buildingColumns: ListaColumn<any>[] = [
    { key: 'name', label: 'Nazwa' },
    { key: 'address', label: 'Adres' },
  ];

  // Akcje do listy budynków
  const buildingActions: ListaAction<any>[] = [
    // Możesz dodać obsługę edycji/usuwania tutaj
  ];

  // Kolumny do listy użytkowników
  const userColumns: ListaColumn<any>[] = [
    { key: 'username', label: 'Login' },
    { key: 'role', label: 'Uprawnienia' },
  ];
  const userActions: ListaAction<any>[] = [
    {
      label: 'Edytuj uprawnienia',
      onClick: (row) => {
        const idx = users.findIndex(u => u._id === row._id);
        setEditUserIndex(idx);
        setEditUser(row);
      },
      className: 'btn-tech px-3 py-1',
    },
  ];

  // Modal edycji uprawnień
  const handleEditUserChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!editUser) return;
    setEditUser({ ...editUser, role: e.target.value });
  };
  const handleEditUserSave = async () => {
    if (editUserIndex !== null && editUser && editUser._id) {
      const res = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editUser._id, role: editUser.role }),
      });
      if (res.ok) {
        const updated = await res.json();
        setUsers(prev => prev.map((u, i) => (i === editUserIndex ? updated : u)));
        setEditUser(null);
        setEditUserIndex(null);
      }
    }
  };
  const closeEditUserModal = () => {
    setEditUser(null);
    setEditUserIndex(null);
  };

  // --- Lista kontrahentów ---
  const contractorColumns: ListaColumn<any>[] = [
    { key: 'name', label: 'Nazwa' },
    { key: 'nip', label: 'NIP' },
    { key: 'address', label: 'Adres' },
    { key: 'city', label: 'Miasto' },
    { key: 'postalCode', label: 'Kod pocztowy' },
    { key: 'country', label: 'Kraj' },
  ];

  const handleAddInventory = async (item: InventoryItem) => {
    const res = await fetch('/api/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (res.ok) {
      const newItem = await res.json();
      setInventory(prev => [...prev, newItem]);
      // Odśwież listę indeksów w PZ (jeśli otwarta w innym oknie)
      if (window && window.localStorage) {
        window.localStorage.setItem('refreshPZInventory', Date.now().toString());
      }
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

  if (!isAdmin) {
    return (
      <div className="card-tech max-w-md mx-auto mt-8 text-center">
        <h2 className="heading-tech mb-4">Brak dostępu</h2>
        <p className="text-lg mb-6">Ta strona jest dostępna tylko dla administratora.</p>
      </div>
    );
  }

  return (
    <RequireAdmin>
      <div className="max-w-5xl mx-auto mt-8">
        <div className="flex gap-4 mb-6">
          <button className={`btn-tech ${activeTab === 'users' ? 'bg-orange-500' : 'bg-slate-800 text-slate-100'}`} onClick={() => setActiveTab('users')}>Użytkownicy</button>
          <button className={`btn-tech ${activeTab === 'buildings' ? 'bg-orange-500' : 'bg-slate-800 text-slate-100'}`} onClick={() => setActiveTab('buildings')}>Budynki</button>
          <button className={`btn-tech ${activeTab === 'contractors' ? 'bg-orange-500' : 'bg-slate-800 text-slate-100'}`} onClick={() => setActiveTab('contractors')}>Kontrahenci</button>
          <button className={`btn-tech ${activeTab === 'inventory' ? 'bg-orange-500' : 'bg-slate-800 text-slate-100'}`} onClick={() => setActiveTab('inventory')}>Indeksy magazynowe</button>
          <button className={`btn-tech ${activeTab === 'warehouses' ? 'bg-orange-500' : 'bg-slate-800 text-slate-100'}`} onClick={() => setActiveTab('warehouses')}>Magazyny</button>
        </div>
        <div className="card-tech">
          {activeTab === 'users' && (
            <div>
              <h2 className="heading-tech mb-4">Dodaj użytkownika</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label-tech">Login:</label>
                  <input type="text" name="username" value={form.username} onChange={handleChange} className="border p-2 rounded w-full bg-slate-900 text-slate-100" required />
                </div>
                <div>
                  <label className="label-tech">Hasło:</label>
                  <input type="password" name="password" value={form.password} onChange={handleChange} className="border p-2 rounded w-full bg-slate-900 text-slate-100" required />
                </div>
                <div>
                  <label className="label-tech">Rola:</label>
                  <select name="role" value={form.role} onChange={handleChange} className="border p-2 rounded w-full bg-slate-900 text-slate-100">
                    <option value="user">Użytkownik</option>
                    <option value="administrator">Administrator</option>
                  </select>
                </div>
                <button type="submit" className="btn-tech">Dodaj użytkownika</button>
                {message && <div className="mt-2 text-green-400 bg-green-900/40 rounded px-3 py-2">{message}</div>}
              </form>
              <h3 className="heading-tech mt-8 mb-2 text-base">Lista użytkowników</h3>
              <Lista data={users} columns={[
                { key: 'username', label: 'Login' },
                { key: 'role', label: 'Rola' }
              ]} rowKey={row => row._id || row.username} />
            </div>
          )}
          {activeTab === 'buildings' && (
            <div>
              <h2 className="heading-tech mb-4">Dodaj budynek</h2>
              <form onSubmit={handleBuildingSubmit} className="space-y-4">
                <div>
                  <label className="label-tech">Nazwa:</label>
                  <input type="text" name="name" value={building.name} onChange={handleBuildingChange} className="border p-2 rounded w-full bg-slate-900 text-slate-100" required />
                </div>
                <div>
                  <label className="label-tech">Adres:</label>
                  <input type="text" name="address" value={building.address} onChange={handleBuildingChange} className="border p-2 rounded w-full bg-slate-900 text-slate-100" required />
                </div>
                <button type="submit" className="btn-tech">Dodaj budynek</button>
                {buildingMsg && <div className="mt-2 text-green-400 bg-green-900/40 rounded px-3 py-2">{buildingMsg}</div>}
              </form>
              <h3 className="heading-tech mt-8 mb-2 text-base">Lista budynków</h3>
              <Lista data={buildings} columns={[
                { key: 'name', label: 'Nazwa' },
                { key: 'address', label: 'Adres' }
              ]} rowKey={row => row._id || row.name} />
            </div>
          )}
          {activeTab === 'contractors' && (
            <div>
              <h2 className="heading-tech mb-4">Kontrahenci</h2>
              <Lista data={contractors} columns={[
                { key: 'name', label: 'Nazwa' },
                { key: 'nip', label: 'NIP' },
                { key: 'address', label: 'Adres' }
              ]} rowKey={row => row._id || row.name} />
            </div>
          )}
          {activeTab === 'inventory' && (
            <div>
              <h2 className="heading-tech mb-4">Zarządzanie indeksami magazynowymi</h2>
              <InventoryManager
                items={inventory}
                onAdd={handleAddInventory}
                onUpdate={handleUpdateInventory}
                onDelete={handleDeleteInventory}
                adminMode={true}
              />
            </div>
          )}
          {activeTab === 'warehouses' && (
            <WarehouseManager />
          )}
        </div>
      </div>
    </RequireAdmin>
  );
}
