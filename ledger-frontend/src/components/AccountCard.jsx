import { useState } from 'react';
import StatusBadge from './StatusBadge';
import { useToast } from '../context/ToastContext';

export default function AccountCard({ account }) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(account._id);
      setCopied(true);
      showToast('Account ID copied to clipboard');
      setTimeout(() => setCopied(false), 1500);
    } catch {
      showToast('Failed to copy account ID', 'error');
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold tracking-wide text-indigo-600 dark:text-indigo-400">
          {account.currency} Account
        </span>
        <StatusBadge status={account.status} />
      </div>

      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400">Balance</p>
        <p className="text-2xl font-bold mt-0.5">
          {Number(account.balance ?? 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{' '}
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {account.currency}
          </span>
        </p>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        <code className="text-xs text-slate-600 dark:text-slate-400 truncate">
          {account._id}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 px-2.5 py-1 text-xs font-medium rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition cursor-pointer"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
    </div>
  );
}
