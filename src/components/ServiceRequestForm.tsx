import React, { useState } from 'react';

interface ServiceRequestFormProps {
  onSubmit: (data: ServiceRequestData) => void;
}

export interface ServiceRequestData {
  title: string;
  description: string;
  building: string;
  priority: 'low' | 'medium' | 'high';
}

const ServiceRequestForm: React.FC<ServiceRequestFormProps> = ({ onSubmit }) => {
  const [form, setForm] = useState<ServiceRequestData>({
    title: '',
    description: '',
    building: '',
    priority: 'medium',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="card-tech max-w-md mx-auto">
      <h2 className="heading-tech">Nowe zgłoszenie serwisowe</h2>
      <input
        type="text"
        name="title"
        placeholder="Tytuł zgłoszenia"
        value={form.title}
        onChange={handleChange}
        className="w-full"
        required
      />
      <textarea
        name="description"
        placeholder="Opis problemu"
        value={form.description}
        onChange={handleChange}
        className="w-full"
        required
      />
      <input
        type="text"
        name="building"
        placeholder="Budynek"
        value={form.building}
        onChange={handleChange}
        className="w-full"
        required
      />
      <label className="label-tech">Priorytet:</label>
      <select
        name="priority"
        value={form.priority}
        onChange={handleChange}
        className="w-full"
      >
        <option value="low">Niski</option>
        <option value="medium">Średni</option>
        <option value="high">Wysoki</option>
      </select>
      <button type="submit" className="btn-tech w-full">Wyślij zgłoszenie</button>
    </form>
  );
};

export default ServiceRequestForm;
