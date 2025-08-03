"use client";
import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';

const PRZEGLAD_TYPES = [
	{
		type: 'elektryczny',
		label: 'Przegląd elektryczny',
		points: [
			'Stan instalacji elektrycznej',
			'Stan rozdzielni',
			'Sprawdzenie wyłączników',
			'Pomiar rezystancji izolacji',
		],
	},
	{
		type: 'budowlany',
		label: 'Przegląd budowlany',
		points: [
			'Stan drzwi i okien',
			'Stan ścian i sufitów',
			'Stan podłóg',
			'Stan dachu',
		],
	},
	{
		type: 'ppoz',
		label: 'Przegląd ppoż',
		points: [
			'Stan gaśnic',
			'Stan oświetlenia awaryjnego',
			'Stan wyjść ewakuacyjnych',
			'Sprawdzenie alarmu ppoż',
		],
	},
];

export default function PrzegladForm() {
	const [type, setType] = useState('');
	const [form, setForm] = useState({
		date: '',
		inspector: '',
		notes: '',
		location: '',
		hours: '', // Dodane pole na godziny pracy
	});
	const [checked, setChecked] = useState<{ [key: string]: boolean }>({});
	const [przeglady, setPrzeglady] = useState<any[]>([]);
	const [editId, setEditId] = useState<string | null>(null);
	const [editForm, setEditForm] = useState<any | null>(null);
	const [filterType, setFilterType] = useState('');
	const [images, setImages] = useState<File[]>([]);
	const [uploading, setUploading] = useState(false);
	const [previewImg, setPreviewImg] = useState<string | null>(null);
	const [customPoints, setCustomPoints] = useState<string[]>([]);
	const [newPoint, setNewPoint] = useState('');
	const [pointStatus, setPointStatus] = useState<{[key: string]: 'ok' | 'fail' | undefined}>({});

	useEffect(() => {
		fetch('/api/przeglady')
			.then((res) => res.json())
			.then((data) => setPrzeglady(data));
	}, []);

	const currentType = PRZEGLAD_TYPES.find((t) => t.type === type);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		setForm({ ...form, [e.target.name]: e.target.value });
	};

	const handleCheck = (point: string) => {
		setChecked((prev) => ({ ...prev, [point]: !prev[point] }));
	};

	const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			setImages(Array.from(e.target.files));
		}
	};

	const uploadImages = async () => {
		setUploading(true);
		const uploaded: string[] = [];
		for (const file of images) {
			const formData = new FormData();
			formData.append('file', file);
			const res = await fetch('/api/upload', {
				method: 'POST',
				body: formData,
			});
			const data = await res.json();
			if (res.ok && data.filename) {
				uploaded.push(data.filename);
			}
		}
		setUploading(false);
		return uploaded;
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!type) return;
		const points = [
			...currentType.points.filter(p => pointStatus[p] === 'ok'),
			...customPoints.filter(p => pointStatus[p] === 'ok'),
		];
		const failedPoints = [
			...currentType.points.filter(p => pointStatus[p] === 'fail'),
			...customPoints.filter(p => pointStatus[p] === 'fail'),
		];
		let imagePaths: string[] = [];
		if (images.length > 0) {
			imagePaths = await uploadImages();
		}
		const body = {
			type,
			date: form.date,
			inspector: form.inspector,
			location: form.location,
			notes: form.notes,
			hours: form.hours, // Dodanie do wysyłki
			points,
			failedPoints,
			images: imagePaths,
		};
		const res = await fetch('/api/przeglady', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(body),
		});
		if (res.ok) {
			alert('Protokół przeglądu zapisany!');
			setForm({ date: '', inspector: '', notes: '', location: '', hours: '' });
			setChecked({});
			setType('');
			setImages([]);
			setCustomPoints([]);
			// Odśwież listę przeglądów
			fetch('/api/przeglady')
				.then((res) => res.json())
				.then((data) => setPrzeglady(data));
		}
	};

	const handleDelete = async (id: string) => {
		if (!window.confirm('Czy na pewno chcesz usunąć ten przegląd?')) return;
		const res = await fetch('/api/przeglady', {
			method: 'DELETE',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ id }),
		});
		if (res.ok) {
			setPrzeglady((prev) => prev.filter((p) => p._id !== id));
		}
	};

	const openEdit = (przeglad: any) => {
		setEditId(przeglad._id);
		setEditForm({ ...przeglad });
	};
	const closeEdit = () => {
		setEditId(null);
		setEditForm(null);
	};
	const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		if (!editForm) return;
		setEditForm({ ...editForm, [e.target.name]: e.target.value });
	};
	const handleEditSave = async () => {
		if (!editId || !editForm) return;
		const res = await fetch('/api/przeglady', {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ id: editId, ...editForm }),
		});
		if (res.ok) {
			const updated = await res.json();
			setPrzeglady((prev) => prev.map((p) => (p._id === editId ? updated : p)));
			closeEdit();
		}
	};

	const generatePDF = (przeglad: any) => {
		const doc = new jsPDF();
		doc.setFontSize(16);
		doc.text('Protokół przeglądu', 20, 20);
		doc.setFontSize(12);
		doc.text(`Typ: ${przeglad.type}`, 20, 35);
		doc.text(`Data: ${przeglad.date}`, 20, 45);
		doc.text(`Inspektor: ${przeglad.inspector}`, 20, 55);
		doc.text(`Lokalizacja: ${przeglad.location}`, 20, 65);
		let y = 75;
		doc.text('Zaliczono:', 20, y);
		y += 10;
		if (przeglad.points?.length > 0) {
			przeglad.points.forEach((pt: string) => {
				doc.text(`✓ ${pt}`, 25, y);
				y += 8;
			});
		} else {
			doc.text('Brak', 25, y);
			y += 8;
		}
		doc.text('Niezaliczono:', 20, y);
		y += 10;
		if (przeglad.failedPoints?.length > 0) {
			przeglad.failedPoints.forEach((pt: string) => {
				doc.text(`✗ ${pt}`, 25, y);
				y += 8;
			});
		} else {
			doc.text('Brak', 25, y);
			y += 8;
		}
		if (przeglad.notes) {
			doc.text(`Uwagi: ${przeglad.notes}`, 20, y);
			y += 10;
		}
		doc.text(`Godziny pracy: ${przeglad.hours || '-'}`, 20, y);
		y += 10;
		if (przeglad.images && przeglad.images.length > 0) {
			doc.text('Załączniki:', 20, y);
			y += 10;
			przeglad.images.forEach((img: string, idx: number) => {
				const imageUrl = `/uploads/${img}`;
				const imgEl = document.createElement('img');
				imgEl.src = imageUrl;
				imgEl.crossOrigin = 'anonymous';
				imgEl.onload = function () {
					const canvas = document.createElement('canvas');
					canvas.width = imgEl.width;
					canvas.height = imgEl.height;
					const ctx = canvas.getContext('2d');
					ctx?.drawImage(imgEl, 0, 0);
					const dataUrl = canvas.toDataURL('image/jpeg');
					doc.addImage(dataUrl, 'JPEG', 20, y, 40, 40);
					y += 45;
					if (idx === przeglad.images.length - 1) {
						doc.save(`protokol_przegladu_${przeglad._id}.pdf`);
					}
				};
			});
			return;
		}
		doc.save(`protokol_przegladu_${przeglad._id}.pdf`);
	};

	const handleAddPoint = () => {
		if (newPoint.trim()) {
			setCustomPoints((prev) => [...prev, newPoint.trim()]);
			setNewPoint('');
		}
	};
	const handleRemovePoint = (idx: number) => {
		setCustomPoints((prev) => prev.filter((_, i) => i !== idx));
	};
	const handlePointStatus = (point: string, status: 'ok' | 'fail') => {
		setPointStatus(prev => ({ ...prev, [point]: prev[point] === status ? undefined : status }));
	};

	return (
		<div className="card-tech max-w-2xl mx-auto mt-8">
			<h2 className="heading-tech mb-4">Protokół przeglądu</h2>
			<form onSubmit={handleSubmit} className="space-y-4">
				<div>
					<label className="label-tech">Typ przeglądu:</label>
					<select
						value={type}
						onChange={(e) => setType(e.target.value)}
						className="border p-2 rounded w-full mt-2 bg-slate-900 text-slate-100"
						required
					>
						<option value="">-- wybierz typ --</option>
						{PRZEGLAD_TYPES.map((t) => (
							<option key={t.type} value={t.type}>
								{t.label}
							</option>
						))}
					</select>
				</div>
				<div>
					<label className="label-tech">Data przeglądu:</label>
					<input
						type="date"
						name="date"
						value={form.date}
						onChange={handleChange}
						className="border p-2 rounded w-full mt-2 bg-slate-900 text-slate-100"
						required
					/>
				</div>
				<div>
					<label className="label-tech">Osoba wykonująca przegląd:</label>
					<input
						type="text"
						name="inspector"
						value={form.inspector}
						onChange={handleChange}
						className="border p-2 rounded w-full mt-2 bg-slate-900 text-slate-100"
						required
					/>
				</div>
				<div>
					<label className="label-tech">Lokalizacja przeglądu:</label>
					<input
						type="text"
						name="location"
						value={form.location}
						onChange={handleChange}
						className="border p-2 rounded w-full mt-2 bg-slate-900 text-slate-100"
						required
					/>
				</div>
				<div>
					<label className="label-tech">Godziny pracy serwisanta:</label>
					<input
						type="text"
						name="hours"
						value={form.hours}
						onChange={handleChange}
						className="border p-2 rounded w-full mt-2 bg-slate-900 text-slate-100"
						placeholder="np. 08:00-12:00"
					/>
				</div>
				{currentType && (
					<div>
						<label className="label-tech">Opis prac przeglądowych:</label>
						<div className="space-y-2 mt-2">
							{currentType.points.map(point => (
  <div key={point} className="flex items-center gap-2 w-full">
    <label htmlFor={point} className="flex-1 text-left label-tech">{point}</label>
    <button
      type="button"
      onClick={() => handlePointStatus(point, 'fail')}
      className={`w-6 h-6 rounded-full border flex items-center justify-center ${pointStatus[point] === 'fail' ? 'bg-red-600 text-white' : 'bg-slate-900 text-red-600 border-red-600'}`}
    >✗</button>
    <button
      type="button"
      onClick={() => handlePointStatus(point, 'ok')}
      className={`w-6 h-6 rounded-full border flex items-center justify-center ${pointStatus[point] === 'ok' ? 'bg-green-600 text-white' : 'bg-slate-900 text-green-600 border-green-600'}`}
    >✓</button>
  </div>
))}
							{/* Punkty dodane przez użytkownika */}
							{customPoints.map((point, idx) => (
  <div key={point} className="flex items-center gap-2 w-full">
    <label htmlFor={point} className="flex-1 text-left label-tech">{point}</label>
    <button
      type="button"
      onClick={() => handlePointStatus(point, 'fail')}
      className={`w-6 h-6 rounded-full border flex items-center justify-center ${pointStatus[point] === 'fail' ? 'bg-red-600 text-white' : 'bg-slate-900 text-red-600 border-red-600'}`}
    >✗</button>
    <button
      type="button"
      onClick={() => handlePointStatus(point, 'ok')}
      className={`w-6 h-6 rounded-full border flex items-center justify-center ${pointStatus[point] === 'ok' ? 'bg-green-600 text-white' : 'bg-slate-900 text-green-600 border-green-600'}`}
    >✓</button>
    <button type="button" onClick={() => handleRemovePoint(idx)} className="text-red-400 text-xs ml-2">Usuń</button>
  </div>
))}
							<div className="flex gap-2 mt-2">
								<input
									type="text"
									value={newPoint}
									onChange={(e) => setNewPoint(e.target.value)}
									placeholder="Dodaj własny punkt"
									className="border p-2 rounded flex-1 bg-slate-900 text-slate-100"
								/>
								<button type="button" onClick={handleAddPoint} className="btn-tech px-2 py-1">Dodaj</button>
							</div>
						</div>
					</div>
				)}
				<div>
					<label className="label-tech">Uwagi dodatkowe:</label>
					<textarea
						name="notes"
						value={form.notes}
						onChange={handleChange}
						className="border p-2 rounded w-full mt-2 bg-slate-900 text-slate-100"
						rows={3}
					/>
				</div>
				<div>
					<label className="label-tech">Załącz zdjęcia (opcjonalnie):</label>
					<input
						type="file"
						multiple
						accept="image/*"
						onChange={handleImagesChange}
						className="border p-2 rounded w-full mt-2"
					/>
					{uploading && <div className="text-xs text-gray-500 mt-2">Trwa przesyłanie zdjęć...</div>}
				</div>
				<button type="submit" className="btn-tech px-4 py-2">
					Zapisz protokół
				</button>
			</form>
			<hr className="my-8" />
			<h3 className="text-lg font-bold mb-4">Lista wykonanych przeglądów</h3>
			<div className="mb-4">
				<label className="font-semibold mr-2">Filtruj wg typu:</label>
				<select
					value={filterType}
					onChange={(e) => setFilterType(e.target.value)}
					className="border p-2 rounded"
				>
					<option value="">Wszystkie</option>
					{PRZEGLAD_TYPES.map((t) => (
						<option key={t.type} value={t.type}>
							{t.label}
						</option>
					))}
				</select>
			</div>
			<ul className="space-y-2">
        {przeglady.filter(p => !filterType || p.type === filterType).map((p) => (
          <li key={p._id} className="border-b pb-2">
            <div className="font-semibold">{p.type} | {p.date}</div>
            <div className="text-sm text-gray-600">Inspektor: {p.inspector}</div>
            <div className="text-sm text-gray-600">Lokalizacja: {p.location}</div>
            <div className="text-sm text-gray-600">Godziny pracy: {p.hours || '-'}</div>
            <div className="text-sm text-gray-600">Godziny pracy serwisanta: {p.serviceHours}</div>
            <div className="text-xs text-gray-400">Zaliczono:
              {p.points?.length > 0 ? (
                <ul className="inline ml-2">
                  {p.points.map((pt: string, idx: number) => (
                    <li key={idx} className="inline-block mr-2 text-green-600">✓ {pt}</li>
                  ))}
                </ul>
              ) : <span className="ml-2 text-gray-400">Brak</span>}
            </div>
            <div className="text-xs text-red-500">Niezaliczono:
              {p.failedPoints?.length > 0 ? (
                <ul className="inline ml-2">
                  {p.failedPoints.map((pt: string, idx: number) => (
                    <li key={idx} className="inline-block mr-2">✗ {pt}</li>
                  ))}
                </ul>
              ) : <span className="ml-2 text-gray-400">Brak</span>}
            </div>
            {p.notes && <div className="text-xs text-gray-500">Uwagi: {p.notes}</div>}
            {p.images && p.images.length > 0 && (
              <div className="flex gap-2 mt-2 flex-wrap">
                {p.images.map((img: string, idx: number) => (
                  <img key={idx} src={`/uploads/${img}`} alt="Załącznik" className="w-20 h-20 object-cover rounded border cursor-pointer" onClick={() => setPreviewImg(`/uploads/${img}`)} />
                ))}
              </div>
            )}
            <div className="flex gap-2 mt-2">
              <button onClick={() => openEdit(p)} className="text-blue-600 hover:underline text-xs">Edytuj</button>
              <button onClick={() => handleDelete(p._id)} className="text-red-600 hover:underline text-xs">Usuń</button>
              <button onClick={() => generatePDF(p)} className="text-green-600 hover:underline text-xs">Generuj PDF</button>
            </div>
          </li>
        ))}
      </ul>
			{/* Modal edycji przeglądu */}
			{editForm && (
				<div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
					<div className="card-tech w-full max-w-md">
						<h3 className="heading-tech mb-4">Edytuj przegląd</h3>
						<div className="space-y-2">
							<input
								type="date"
								name="date"
								value={editForm.date}
								onChange={handleEditChange}
								className="border p-2 rounded w-full bg-slate-900 text-slate-100"
								required
							/>
							<input
								type="text"
								name="inspector"
								value={editForm.inspector}
								onChange={handleEditChange}
								className="border p-2 rounded w-full bg-slate-900 text-slate-100"
								required
							/>
							<input
								type="text"
								name="location"
								value={editForm.location}
								onChange={handleEditChange}
								className="border p-2 rounded w-full bg-slate-900 text-slate-100"
								required
							/>
							<input
								type="text"
								name="serviceHours"
								value={editForm.serviceHours}
								onChange={handleEditChange}
								className="border p-2 rounded w-full bg-slate-900 text-slate-100"
							/>
							<textarea
								name="notes"
								value={editForm.notes}
								onChange={handleEditChange}
								className="border p-2 rounded w-full bg-slate-900 text-slate-100"
								rows={2}
							/>
						</div>
						<div className="flex justify-end gap-2 mt-4">
							<button onClick={closeEdit} className="btn-tech px-4 py-2 bg-slate-800 text-orange-200">Anuluj</button>
							<button
								onClick={handleEditSave}
								className="btn-tech px-4 py-2"
							>
								Zapisz
							</button>
						</div>
					</div>
				</div>
			)}
			{/* Modal podglądu zdjęcia */}
			{previewImg && (
				<div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50" onClick={() => setPreviewImg(null)}>
					<img src={previewImg} alt="Podgląd" className="max-w-full max-h-full rounded shadow-lg" />
				</div>
			)}
		</div>
	);
}
