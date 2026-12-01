import { useEffect, useState } from 'react';
import api from '../api/axios';
import AccountCard from '../components/AccountCard';
import { useToast } from '../context/ToastContext';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'INR'];

export default function Dashboard() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState('USD');
  const [creating, setCreating] = useState(false);
  const { showToast } = useToast();

  async function fetchAccounts() {
    try {
      const res = await api.get('/accounts');
      setAccounts(res.data.accounts || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load accounts', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAccounts();
  }, []);

  async function handleCreateAccount(e) {
    e.preventDefault();
    setCreating(true);

    try {
      await api.post('/accounts', { currency });
      showToast(`${currency} account created!`);
      await fetchAccounts();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create account', 'error');
    } finally {
      setCreating(false);
    }
  }

  const totalBalance = accounts.reduce((sum, acc) => sum + Number(acc.balance || 0), 0);

  return (
    <div className="space-y-8">
      {/* Header + Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Total Balance (All Accounts)</p>
          <h1 className="text-3xl font-bold mt-1">
            {totalBalance.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {accounts.length} {accounts.length === 1 ? 'account' : 'accounts'} active
          </p>
        </div>

        {/* Create Account Form */}
        <form onSubmit={handleCreateAccount} className="flex items-center gap-2">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {CURRENCIES.map((cur) => (
              <option key={cur} value={cur}>
                {cur}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={creating}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-4 py-2 text-sm font-medium transition cursor-pointer"
          >
            {creating ? 'Creating...' : 'Create account'}
          </button>
        </form>
      </div>

      {/* Accounts Grid */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Your Accounts</h2>

        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          </div>
        ) : accounts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            You do not have any accounts yet. Choose a currency above and click &quot;Create account&quot;.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.map((account) => (
              <AccountCard key={account._id} account={account} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
