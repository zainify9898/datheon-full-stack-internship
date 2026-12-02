import React, { useState } from 'react';
import { api, saveSession } from '../api.js';

export default function Login({ onAuth }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Please enter your name.');
      return;
    }
    setBusy(true);
    try {
      const result =
        mode === 'register'
          ? await api.register(name.trim(), email.trim(), password)
          : await api.login(email.trim(), password);
      saveSession(result);
      onAuth(result.user);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Task Manager</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Datheon Task 4 &middot; Muhammad Zain Ul Islam
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-gray-800 rounded-xl p-5 sm:p-6"
          noValidate
        >
          <div className="flex rounded-lg border border-gray-300 dark:border-gray-700 overflow-hidden mb-5" role="tablist">
            {['login', 'register'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setMode(m); setError(''); }}
                className={`flex-1 py-2 text-sm font-medium ${
                  mode === m ? 'bg-[#0099FF] text-white' : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                {m === 'login' ? 'Log in' : 'Register'}
              </button>
            ))}
          </div>

          {mode === 'register' && (
            <div className="mb-3">
              <label htmlFor="name" className="block text-sm font-medium mb-1">Name</label>
              <input
                id="name" type="text" value={name} onChange={(e) => setName(e.target.value)}
                placeholder="Muhammad Zain Ul Islam" autoComplete="name" maxLength={100}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-black border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0099FF]"
              />
            </div>
          )}

          <div className="mb-3">
            <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
            <input
              id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com" autoComplete="email"
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-black border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0099FF]"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="block text-sm font-medium mb-1">Password</label>
            <input
              id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'At least 6 characters' : 'Your password'}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-black border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0099FF]"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 dark:text-red-400 mb-4" role="alert">{error}</p>
          )}

          <button
            type="submit" disabled={busy}
            className="w-full px-4 py-2 rounded-lg bg-[#0099FF] text-white font-medium hover:opacity-90 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#0099FF] focus:ring-offset-2"
          >
            {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>
        </form>

        <p className="text-xs text-gray-400 dark:text-gray-500 text-center mt-4">
          Tasks are stored in MongoDB under your account — the same list on any device.
        </p>
      </div>
    </main>
  );
}
