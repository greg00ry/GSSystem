"use client";
import React from "react";

export default function MainPage() {
  return (
    <div className="card-tech max-w-3xl mx-auto mt-12 text-center">
      <h1 className="heading-tech text-3xl mb-4">GSSystem</h1>
      <p className="text-lg mb-6 text-slate-300">
        Witaj w głównej stronie systemu!<br />
        Zarządzaj zgłoszeniami serwisowymi, magazynem części, dokumentami oraz użytkownikami.
      </p>
      <div className="flex flex-col gap-4 items-center">
        <a href="/servicerequests" className="btn-tech">Zgłoszenia serwisowe</a>
        <a href="/inventory" className="btn-tech bg-green-700 hover:bg-green-800">Magazyn</a>
        <a href="/documents" className="btn-tech bg-yellow-700 hover:bg-yellow-800">Dokumenty</a>
        <a href="/admin" className="btn-tech bg-purple-700 hover:bg-purple-800">Panel administratora</a>
      </div>
    </div>
  );
}
