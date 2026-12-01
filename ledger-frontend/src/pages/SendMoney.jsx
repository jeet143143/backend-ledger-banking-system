import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

export default function SendMoney() {
  const [accounts, setAccounts] = useState([]);
  const [fromAccount, setFromAccount] = useState('');
  const [toAccount, setToAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const { showToast } = useToast();

  async function fetchAccounts() {
    try {
      const res = await api.get('/accounts');
      const list = res.data.accounts || [];
      setAccounts(list);
      if (list.length > 0 && !fromAccount) {
        setFromAccount(list[0]._id);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load accounts', 'error');
    } finally {
      setLoadingAccounts(false);
    }
  }

  useEffect(() => {
    fetchAccounts();
  }, []);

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
      const res = await api.post('/transactions', {
        fromAccount,
        toAccount: toAccount.trim(),
        amount: numericAmount,
        idempotencyKey,
      });

      const msg = res.data?.message || 'Transaction completed successfully';
      setFeedback({ type: 'success', text: msg });
      showToast(msg);
      setToAccount('');
      setAmount('');
      await fetchAccounts();
    } catch (err) {
      const msg = err.response?.data?.message || 'Transfer failed. Please try again.';
      setFeedback({ type: 'error', text: msg });
      showToast(msg, 'error');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
      <h1 className="text-2xl font-bold mb-1">Send Money</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        Transfer funds to another account using double-entry ledger records.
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

      {loadingAccounts ? (
        <div className="py-10 flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </div>
      ) : accounts.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Create an account on the Dashboard first before sending money.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">From Account</label>
            <select
              value={fromAccount}
              onChange={(e) => setFromAccount(e.target.value)}
              required
              disabled={pending}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {accounts.map((acc) => (
                <option key={acc._id} value={acc._id}>
                  {acc.currency} — Balance: {Number(acc.balance ?? 0).toFixed(2)} ({acc._id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Receiver Account ID</label>
            <input
              type="text"
              required
              disabled={pending}
              value={toAccount}
              onChange={(e) => setToAccount(e.target.value)}
              placeholder="Paste recipient account _id"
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
              placeholder="100"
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
            {pending ? 'Processing transfer...' : 'Send Money'}
          </button>
        </form>
      )}
    </div>
  );
}
