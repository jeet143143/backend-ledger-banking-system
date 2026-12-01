import { useEffect, useState } from 'react';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';

export default function History() {
  const [transactions, setTransactions] = useState([]);
  const [myAccountIds, setMyAccountIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchHistory() {
      try {
        const [txRes, accRes] = await Promise.all([
          api.get('/transactions'),
          api.get('/accounts'),
        ]);

        const ids = new Set((accRes.data.accounts || []).map((acc) => acc._id));
        setMyAccountIds(ids);
        setTransactions(txRes.data.transactions || []);
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to load history', 'error');
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, []);

  function getDirection(tx) {
    const fromId = tx.fromAccount?._id || tx.fromAccount;
    const toId = tx.toAccount?._id || tx.toAccount;
    const isFromMine = myAccountIds.has(fromId);
    const isToMine = myAccountIds.has(toId);

    if (isFromMine && isToMine) return 'internal';
    if (isToMine) return 'credit';
    return 'debit';
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Transaction History</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Newest transactions appear first.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No transactions found yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">From</th>
                  <th className="px-4 py-3">To</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {transactions.map((tx) => {
                  const direction = getDirection(tx);
                  const fromId = tx.fromAccount?._id || tx.fromAccount;
                  const toId = tx.toAccount?._id || tx.toAccount;
                  const currency = tx.fromAccount?.currency || tx.toAccount?.currency || '';

                  return (
                    <tr key={tx._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="px-4 py-3 whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {new Date(tx.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-xs font-medium capitalize ${
                            direction === 'credit'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                              : direction === 'debit'
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {direction}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                        {fromId}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                        {toId}
                      </td>
                      <td className="px-4 py-3 font-semibold whitespace-nowrap">
                        {direction === 'credit' ? '+' : direction === 'debit' ? '-' : ''}
                        {Number(tx.amount).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}{' '}
                        <span className="text-xs font-normal text-slate-500">{currency}</span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={tx.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
