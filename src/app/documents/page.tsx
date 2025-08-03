"use client";
import React, { useState } from 'react';
import PrzegladForm from './przeglad';

const DOCUMENT_TYPES = [
	{
		type: 'przeglad',
		label: 'Protokół przeglądu',
	},
	{
		type: 'serwis',
		label: 'Protokół serwisowy',
	},
	{
		type: 'pz',
		label: 'Dokument PZ',
	},
	{
		type: 'wz',
		label: 'Dokument WZ',
	},
];

export default function DocumentsPage() {
	const [selectedType, setSelectedType] = useState<string>('');

	return (
		<div className="card-tech max-w-2xl mx-auto mt-8">
			<h2 className="heading-tech mb-4">Nowy dokument</h2>
			<div className="mb-4">
				<label className="label-tech">Wybierz typ dokumentu:</label>
				<select
					value={selectedType}
					onChange={e => setSelectedType(e.target.value)}
					className="border p-2 rounded w-full mt-2 bg-slate-900 text-slate-100"
				>
					<option value="">-- wybierz --</option>
					{DOCUMENT_TYPES.map(doc => (
						<option key={doc.type} value={doc.type}>
							{doc.label}
						</option>
					))}
				</select>
			</div>
			{selectedType === 'przeglad' && <PrzegladForm />}
			{/* Możesz dodać obsługę innych typów dokumentów tutaj */}
		</div>
	);
}
