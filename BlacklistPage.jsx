import { useState, useEffect } from 'react';
import { api } from '../lib/api.js';
import { Plus, Trash2, Upload, Ban, Search } from 'lucide-react';

export default function BlacklistPage() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [newEmail, setNewEmail] = useState('');
  const [newReason, setNewReason] = useState('');
  const [adding, setAdding] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.getBlacklist({ page }).then(d => { setItems(d.items || []); setTotal(d.total || 0); });
  useEffect(() => { load(); }, [page]);

  const handleAdd = async () => {
    if (!newEmail.trim()) { setError('Email required'); return; }
    setError('');
    try {
      await api.addToBlacklist(newEmail.trim(), newReason.trim() || 'manual');
      setNewEmail(''); setNewReason(''); setAdding(false);
      load();
    } catch (e) { setError(e.message); }
  };

  const handleDelete = async (id) => {
    await api.removeFromBlacklist(id);
    load();
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async ev => {
      const res = await api.importBlacklist(ev.target.result).catch(err => ({ error: err.message }));
      setImportResult(res);
      load();
    };
    reader.readAsText(file);
  };

  const totalPages = Math.ceil(total / 50);

  return (
    <div className="p-8 fade-in max-w-2xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-700 text-2xl text-white">Blacklist</h1>
          <p className="text-gray-500 text-sm mt-1">{total} addresses — never contacted</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="btn-secondary cursor-pointer">
            <Upload size={14} /> Import CSV
            <input type="file" accept=".csv" className="hidden" onChange={handleImport} />
          </label>
          <button onClick={() => setAdding(true)} className="btn-primary">
            <Plus size={14} /> Add Email
          </button>
        </div>
      </div>

      {importResult && (
        <div className={`mb-4 px-4 py-3 rounded-lg border text-sm flex items-center justify-between ${importResult.error ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}`}>
          <span>{importResult.error || `${importResult.added} emails added to blacklist`}</span>
          <button onClick={() => setImportResult(null)} className="text-current opacity-60 hover:opacity-100 text-lg leading-none">×</button>
        </div>
      )}

      {adding && (
        <div className="card mb-4 border-accent/30">
          <h3 className="text-sm font-medium text-white mb-3">Add to Blacklist</h3>
          <div className="grid gap-2">
            <input className="input text-sm" placeholder="email@example.com" value={newEmail} onChange={e => setNewEmail(e.target.value)} />
            <input className="input text-sm" placeholder="Reason (optional)" value={newReason} onChange={e => setNewReason(e.target.value)} />
          </div>
          {error && <div className="text-rose-400 text-xs mt-2">{error}</div>}
          <div className="flex gap-2 mt-3">
            <button onClick={() => { setAdding(false); setError(''); }} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleAdd} className="btn-primary flex-1">Add</button>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="card text-center py-14">
          <Ban size={36} className="text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 font-medium mb-1">Blacklist is empty</p>
          <p className="text-gray-600 text-sm">Emails added here will never be contacted</p>
        </div>
      ) : (
        <div className="card">
          <div className="divide-y divide-base-700">
            {items.map(item => (
              <div key={item.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="text-sm text-white font-mono">{item.email}</div>
                  <div className="text-xs text-gray-600 mt-0.5 flex items-center gap-2">
                    <span>{item.reason || 'manual'}</span>
                    <span>·</span>
                    <span>{new Date(item.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-rose-500/15 text-gray-600 hover:text-rose-400 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4 pt-4 border-t border-base-700">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary py-1 px-3 text-xs disabled:opacity-30">← Prev</button>
              <span className="text-xs text-gray-500">Page {page} of {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary py-1 px-3 text-xs disabled:opacity-30">Next →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
