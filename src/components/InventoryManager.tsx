import React, { useState } from 'react';

export interface InventoryItem {
  name: string;
  quantity: number;
  location?: string;
  category?: string;
  code: string;
  totalValue: number;
  vatRate?: number; // Dodane pole VAT
  supplier?: string;
  expiryDate?: string;
  minQuantity?: number;
  description?: string;
  _id?: string;
}

interface InventoryManagerProps {
  items: InventoryItem[];
  onAdd: (item: InventoryItem) => void;
  onUpdate: (index: number, item: InventoryItem) => void;
  onDelete: (index: number) => void;
  adminMode?: boolean;
}

const InventoryManager: React.FC<InventoryManagerProps> = ({ items, onAdd, onUpdate, onDelete, adminMode }) => {
  const [newItem, setNewItem] = useState<InventoryItem>({ 
    name: '', 
    quantity: 0, 
    location: '', 
    category: '',
    code: '',
    totalValue: 0,
    vatRate: 23,
    supplier: '',
    expiryDate: '',
    minQuantity: 0,
    description: ''
  });
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewItem((prev) => {
      const updated = { 
        ...prev, 
        [name]: ['quantity', 'vatRate'].includes(name) ? Number(value) : value 
      };
      return updated;
    });
  };

  const generateCode = () => {
    const categoryCode = newItem.category.substring(0, 2).toUpperCase();
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    setNewItem(prev => ({ ...prev, code: `${categoryCode}${randomNum}` }));
  };

  const validate = () => {
    const errors: { [key: string]: string } = {};
    if (!newItem.name) errors.name = 'Nazwa jest wymagana';
    if (!newItem.code) errors.code = 'Kod indeksu jest wymagany';
    if (newItem.quantity < 0) errors.quantity = 'Ilość nie może być ujemna';
    return errors;
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validate();
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;
    const itemToAdd = {
      ...newItem,
      totalValue: newItem.quantity // totalValue = quantity, bo nie ma ceny
    };
    onAdd(itemToAdd);
    setNewItem({
      name: '',
      quantity: 0,
      code: '',
      totalValue: 0
    } as InventoryItem);
    setFormErrors({});
    setShowAddModal(false);
  };

  // Edit modal handlers
  const openEditModal = (idx: number) => {
    setEditIndex(idx);
    setEditItem({ ...items[idx] });
  };
  const closeEditModal = () => {
    setEditIndex(null);
    setEditItem(null);
  };
  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!editItem) return;
    const { name, value } = e.target;
    setEditItem(prev => {
      if (!prev) return prev;
      const updated = { 
        ...prev, 
        [name]: ['quantity'].includes(name) ? Number(value) : value 
      };
      // Usuwamy automatyczne wyliczanie totalValue, bo nie ma już ceny
      return updated;
    });
  };
  const handleEditSave = () => {
    if (editIndex !== null && editItem) {
      onUpdate(editIndex, editItem);
      closeEditModal();
    }
  };

  return (
    <div className="card-tech max-w-2xl mx-auto mt-8">
      <h2 className="heading-tech">{adminMode ? 'Zarządzanie indeksami magazynowymi' : 'Stan magazynowy'}</h2>
      {adminMode ? (
        <>
          <button className="btn-tech mb-4" onClick={() => setShowAddModal(true)}>Dodaj indeks</button>
          {/* Modal dodawania i edycji indeksu (jak dotychczas) */}
          {/* Tabela indeksów (bez ilości, tylko nazwa, kod, kategoria, opis) */}
          <div className="w-full overflow-x-auto mt-4">
            <table className="table-tech w-full text-sm">
              <thead>
                <tr>
                  <th>Nazwa</th>
                  <th>Kod</th>
                  <th>Kategoria</th>
                  <th>Opis</th>
                  <th>Akcje</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={item._id || idx}>
                    <td>{item.name}</td>
                    <td>{item.code}</td>
                    <td>{item.category}</td>
                    <td>{item.description}</td>
                    <td>
                      <button className="text-blue-500 mr-2" onClick={() => openEditModal(idx)}>Edytuj</button>
                      <button className="text-red-500" onClick={() => onDelete(idx)}>Usuń</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Modal edycji jak dotychczas */}
          {editItem && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
              <div className="card-tech w-full max-w-md overflow-y-auto max-h-[90vh]">
                <h3 className="heading-tech mb-4 text-lg">Edytuj indeks</h3>
                <div className="space-y-2">
                  <input type="text" name="name" value={editItem.name} onChange={handleEditChange} className="border p-2 rounded w-full bg-slate-900 text-slate-100" required />
                  <input type="text" name="code" value={editItem.code} onChange={handleEditChange} className="border p-2 rounded w-full bg-slate-900 text-slate-100" required />
                  <input type="text" name="category" value={editItem.category} onChange={handleEditChange} className="border p-2 rounded w-full bg-slate-900 text-slate-100" />
                  <textarea name="description" value={editItem.description} onChange={handleEditChange} className="border p-2 rounded w-full bg-slate-900 text-slate-100" rows={2} />
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <button onClick={closeEditModal} className="btn-tech bg-slate-700 hover:bg-slate-600">Anuluj</button>
                  <button onClick={handleEditSave} className="btn-tech">Zapisz</button>
                </div>
              </div>
            </div>
          )}
          {/* Modal dodawania analogicznie jak dotychczas */}
          {showAddModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
              <div className="card-tech w-full max-w-lg relative">
                <button onClick={() => setShowAddModal(false)} className="absolute top-2 right-2 text-slate-400 hover:text-orange-400 text-xl">&times;</button>
                <h3 className="heading-tech mb-4 text-lg">Dodaj indeks magazynowy</h3>
                <form onSubmit={handleAdd} className="flex gap-2 flex-wrap">
                  <div className="flex flex-col flex-1 min-w-[180px]">
                    <label htmlFor="name" className="label-tech mb-1">Nazwa części / materiału</label>
                    <input type="text" id="name" name="name" placeholder="np. Pompa obiegowa" value={newItem.name} onChange={handleChange} className={`border p-2 rounded bg-slate-900 text-slate-100 ${formErrors.name ? 'border-red-500' : ''}`} required />
                    {formErrors.name && <span className="text-red-400 text-xs mt-1">{formErrors.name}</span>}
                  </div>
                  <div className="flex flex-col flex-1 min-w-[180px]">
                    <label htmlFor="code" className="label-tech mb-1">Kod indeksu (unikalny)</label>
                    <input type="text" id="code" name="code" placeholder="np. POMPA-001" value={newItem.code} onChange={handleChange} className={`border p-2 rounded bg-slate-900 text-slate-100 ${formErrors.code ? 'border-red-500' : ''}`} required />
                    {formErrors.code && <span className="text-red-400 text-xs mt-1">{formErrors.code}</span>}
                  </div>
                  <div className="flex flex-col flex-1 min-w-[180px]">
                    <label htmlFor="category" className="label-tech mb-1">Kategoria</label>
                    <input type="text" id="category" name="category" placeholder="np. Pompy" value={newItem.category} onChange={handleChange} className="border p-2 rounded bg-slate-900 text-slate-100" />
                  </div>
                  <div className="flex flex-col flex-1 min-w-[180px]">
                    <label htmlFor="description" className="label-tech mb-1">Opis</label>
                    <textarea id="description" name="description" placeholder="Opis indeksu" value={newItem.description} onChange={handleChange} className="border p-2 rounded bg-slate-900 text-slate-100" rows={2} />
                  </div>
                  <div className="flex-1 min-w-[120px] flex items-end">
                    <button type="submit" className="btn-tech w-full">Dodaj</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      ) : (
        // Stan magazynowy (tylko podgląd, bez akcji)
        <div className="w-full overflow-x-auto mt-4">
          <table className="table-tech w-full text-sm">
            <thead>
              <tr>
                <th>Nazwa</th>
                <th>Kod</th>
                <th>Ilość</th>
                <th>Wartość</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={item._id || idx}>
                  <td>{item.name}</td>
                  <td>{item.code}</td>
                  <td>{item.quantity}</td>
                  <td>{item.totalValue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default InventoryManager;
