import { useState, useEffect } from 'react';
import { api } from '../lib/api.js';
import { Plus, Trash2, Edit, Check, X, Inbox, AlertCircle } from 'lucide-react';

export default function InboxesPage() {
  const [inboxes, setInboxes] = useState([]);
  const [adding, setAdding] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [newCap, setNewCap] = useState(100);
  const [editId, setEditId] = useState(null);
  const [editLabel, setEditLabel] = useState('');
  const [editCap, setEditCap] = useState(100);
  const [error, setError] = useState('');

  const load = () => api.getInboxes().then(setInboxes);
  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!newEmail.trim()) { setError('Email is required'); return; }
    setError('');
    try {
      await api.createInbox({ email: newEmail.trim(), label: newLabel.trim(), daily_cap: newCap });
      setNewEmail(''); setNewLabel(''); setNewCap(100); setAdding(false);
      load();
    } catch (e) { setError(e.message); }
  };

  const handleEdit = async (id) => {
    await api.updateInbox(id, { label: editLabel, daily_cap: editCap });
    setEditId(null); load();
  };

  const handleToggle = async (inbox) => {
    await api.updateInbox(inbox.id, { active: !inbox.active });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this inbox?')) return;
    await api.deleteInbox(id);
    load();
  };

  const totalCap = inboxes.filter(i => i.active).reduce((s, i) => s + (i.daily_cap || 100), 0);

  return (
    <div className="p-8 fade-in max-w-2xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-700 text-2xl text-white">Inboxes</h1>
          <p className="text-gray-500 text-sm mt-1">{inboxes.filter(i => i.active).length} active · {totalCap} emails/day total capacity</p>
        </div>
        <button onClick={() => setAdding(true)} className="btn-primary">
          <Plus size={15} /> Add Inbox
        </button>
      </div>

      {inboxes.length === 0 && !adding && (
        <div className="card text-center py-14">
          <Inbox size={36} className="text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 font-medium mb-1">No inboxes configured</p>
          <p className="text-gray-600 text-sm mb-5">Add your sending email addresses to get started</p>
          <button onClick={() => setAdding(true)} className="btn-primary mx-auto w-fit">
            <Plus size={14} /> Add First Inbox
          </button>
        </div>
      )}

      {adding && (
        <div className="card mb-4 border-accent/30">
          <h3 className="text-sm font-medium text-white mb-4">Add New Inbox</h3>
          <div className="grid gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Email Address *</label>
              <input className="input" placeholder="sender@yourdomain.com" value={newEmail} onChange={e => setNewEmail(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Label (optional)</label>
              <input className="input" placeholder="e.g. Main inbox" value={newLabel} onChange={e => setNewLabel(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Daily cap</label>
              <input type="number" className="input" value={newCap} onChange={e => setNewCap(parseInt(e.target.value) || 100)} />
            </div>
          </div>
          {error && <div className="text-rose-400 text-xs mt-2 flex items-center gap-1"><AlertCircle size={12} />{error}</div>}
          <div className="flex gap-2 mt-4">
            <button onClick={() => { setAdding(false); setError(''); }} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleAdd} className="btn-primary flex-1">Add Inbox</button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {inboxes.map(inbox => (
          <div key={inbox.id} className={`card transition-all ${!inbox.active ? 'opacity-50' : ''}`}>
            {editId === inbox.id ? (
              <div className="flex items-center gap-3">
                <div className="flex-1 grid grid-cols-2 gap-2">
                  <input className="input text-sm" placeholder="Label" value={editLabel} onChange={e => setEditLabel(e.target.value)} />
                  <input type="number" className="input text-sm" placeholder="Daily cap" value={editCap} onChange={e => setEditCap(parseInt(e.target.value) || 100)} />
                </div>
                <button onClick={() => handleEdit(inbox.id)} className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 transition-colors">
                  <Check size={15} />
                </button>
                <button onClick={() => setEditId(null)} className="p-2 rounded-lg hover:bg-base-700 text-gray-500 transition-colors">
                  <X size={15} />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${inbox.active ? 'bg-emerald-400' : 'bg-gray-600'}`} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-white font-mono">{inbox.email}</span>
                      {inbox.label && <span className="text-xs text-gray-500 bg-base-700 px-2 py-0.5 rounded-full">{inbox.label}</span>}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">{inbox.daily_cap} emails/day max</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleToggle(inbox)}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${inbox.active ? 'border-base-600 text-gray-400 hover:text-amber-400 hover:border-amber-500/30' : 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'}`}
                  >
                    {inbox.active ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    onClick={() => { setEditId(inbox.id); setEditLabel(inbox.label || ''); setEditCap(inbox.daily_cap || 100); }}
                    className="p-1.5 rounded-lg hover:bg-base-700 text-gray-500 hover:text-white transition-colors"
                  >
                    <Edit size={14} />
                  </button>
                  <button onClick={() => handleDelete(inbox.id)} className="p-1.5 rounded-lg hover:bg-rose-500/15 text-gray-500 hover:text-rose-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
