"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [message, setMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('user');
      if (user) {
        // Przekieruj zalogowanego użytkownika do panelu admina lub głównej
        const parsed = JSON.parse(user);
        if (parsed.role === 'administrator') {
          router.replace('/admin');
        } else {
          router.replace('/');
        }
      }
    }
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    const res = await fetch('/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
      credentials: 'include',
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setMessage('Zalogowano!');
      // Zapisz token JWT z odpowiedzi JSON
      localStorage.setItem('user', JSON.stringify({ ...data.user, token: data.token }));
      // Przekieruj do strony głównej lub panelu admina z pełnym przeładowaniem
      if (data.user.role === 'administrator') {
        window.location.href = '/admin';
      } else {
        window.location.href = '/';
      }
    } else {
      setMessage(data.error || 'Błędny login lub hasło');
    }
  };

  return (
    <div className="card-tech max-w-md mx-auto mt-16">
      <h2 className="heading-tech">Logowanie</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="username"
          value={form.username}
          onChange={handleChange}
          placeholder="Login"
          className="w-full"
          required
        />
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Hasło"
          className="w-full"
          required
        />
        <button type="submit" className="btn-tech w-full">Zaloguj</button>
      </form>
      {message && <div className="mt-4 text-green-400 font-semibold">{message}</div>}
    </div>
  );
}
