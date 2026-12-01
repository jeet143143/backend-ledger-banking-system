import { useState } from 'react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

export default function Admin() {
  const [toAccount, setToAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const { showToast } = useToast();

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback(null);

    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      setFeedback({ type: 'error', text: 'Please enter a valid positive amount.' });
      return;
    }

    setPending(true);
    try {
      const idempotencyKey = crypto.randomUUID();
      const res = await api.post('/transactions/system/initial-funds', {
        toAccount: toAccount.trim(),
        amount: numericAmount,
        idempotencyKey,
      });

      const msg = res.data?.message || 'Initial funds credited successfully';
      setFeedback({ type: 'success', text: msg });
      showToast(msg);
      setToAccount('');
      setAmount('');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to fund account.';
      setFeedback({ type: 'error', text: msg });
      showToast(msg, 'error');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
      <h1 className="text-2xl font-bold mb-1">Admin — Initial Funds</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        System user tool to credit initial funds to any active account.
      </p>

      {feedback && (
        <div
          className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/60 dark:border-red-800 dark:text-red-300'
              : 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950/60 dark:border-green-800 dark:text-green-300'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Target Account ID</label>
          <input
            type="text"
            required
            disabled={pending}
            value={toAccount}
            onChange={(e) => setToAccount(e.target.value)}
            placeholder="Paste target account _id"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Amount</label>
          <input
            type="number"
            required
            min="0.01"
            step="0.01"
            disabled={pending}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="1000"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium py-2.5 text-sm transition cursor-pointer"
        >
          {pending && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          )}
          {pending ? 'Funding account...' : 'Send Initial Funds'}
        </button>
      </form>
    </div>
  );
}
