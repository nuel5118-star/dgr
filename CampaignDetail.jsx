import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import {
  ArrowLeft, Play, Pause, Edit, Upload, Users, Mail, CheckCircle,
  XCircle, AlertTriangle, Ban, Trash2, RefreshCw, ChevronLeft, ChevronRight
} from 'lucide-react';

function ImportModal({ campaignId, onClose, onDone }) {
  const [csv, setCsv] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setCsv(ev.target.result);
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!csv.trim()) { setError('Please select a CSV file'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await api.importContacts(campaignId, csv);
      setResult(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-base-800 border border-base-600 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
        <h3 className="font-display font-700 text-white text-lg mb-1">Import Contacts</h3>
        <p className="text-gray-500 text-sm mb-5">Upload a CSV with columns: email, first_name, last_name, company, city, phone</p>

        {!result ? (
          <>
            <div className="border-2 border-dashed border-base-600 hover:border-accent/40 rounded-xl p-8 text-center mb-4 transition-colors">
              <Upload size={24} className="text-gray-600 mx-auto mb-3" />
              <p className="text-sm text-gray-400 mb-3">Drop your CSV file here or</p>
              <label className="btn-primary cursor-pointer mx-auto w-fit">
                Browse File
                <input type="file" accept=".csv" className="hidden" onChange={handleFile} />
              </label>
              {csv && <p className="text-xs text-emerald-400 mt-3 flex items-center justify-center gap-1"><CheckCircle size={12} />File loaded — {csv.split('\n').length - 1} rows detected</p>}
            </div>

            {error && <div className="text-rose-400 text-sm bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2 mb-4">{error}</div>}

            <div className="flex gap-3">
              <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleImport} disabled={loading || !csv} className="btn-primary flex-1">
                {loading ? 'Importing...' : 'Import Contacts'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-center">
                <div className="text-2xl font-display font-700 text-emerald-400">{result.imported}</div>
                <div className="text-xs text-gray-500 mt-1">Imported</div>
              </div>
              <div className="bg-base-900 border border-base-700 rounded-xl p-4 text-center">
                <div className="text-2xl font-display font-700 text-gray-400">{result.skipped + result.duplicates}</div>
                <div className="text-xs text-gray-500 mt-1">Skipped / Dupes</div>
              </div>
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 text-center">
                <div className="text-2xl font-display font-700 text-rose-400">{result.invalid}</div>
                <div className="text-xs text-gray-500 mt-1">Invalid Emails</div>
              </div>
              <div className="bg-base-900 border border-base-700 rounded-xl p-4 text-center">
                <div className="text-2xl font-display font-700 text-amber-400">{result.duplicates}</div>
                <div className="text-xs text-gray-500 mt-1">Duplicates</div>
              </div>
            </div>
            {result.errors?.length > 0 && (
              <div className="bg-base-900 rounded-lg p-3 mb-4 max-h-32 overflow-y-auto">
                {result.errors.slice(0, 10).map((e, i) => (
                  <div key={i} className="text-xs text-rose-400 py-0.5">{e}</div>
                ))}
              </div>
            )}
            <button onClick={() => { onDone(); onClose(); }} className="btn-primary w-full">Done</button>
          </>
        )}
      </div>
    </div>
  );
}

export default function CampaignDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showImport, setShowImport] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [c, ct] = await Promise.all([
      api.getCampaign(id),
      api.getContacts(id, { page, status: statusFilter })
    ]);
    setCampaign(c);
    setContacts(ct.contacts || []);
    setTotal(ct.total || 0);
    setLoading(false);
  };

  useEffect(() => { load(); }, [id, page, statusFilter]);

  const handleLaunch = async () => {
    if (!confirm('Launch this campaign? Emails will start sending immediately.')) return;
    setLaunching(true);
    try {
      const res = await api.launchCampaign(id);
      alert(`Campaign launched! ${res.scheduled} contacts scheduled.`);
      load();
    } catch (e) {
      alert('Error: ' + e.message);
    } finally {
      setLaunching(false);
    }
  };

  const handlePause = async () => { await api.pauseCampaign(id); load(); };
  const handleResume = async () => { await api.resumeCampaign(id); load(); };

  const handleRemoveContact = async (contactId) => {
    if (!confirm('Remove this contact from the sequence?')) return;
    await api.removeContact(id, contactId);
    load();
  };

  const handleBlacklist = async (contactId) => {
    if (!confirm('Blacklist this contact? They will never be contacted again.')) return;
    await api.blacklistContact(contactId, 'manual');
    load();
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!campaign) return <div className="p-8 text-center text-gray-500">Campaign not found</div>;

  const totalPages = Math.ceil(total / 50);
  const steps = (campaign.campaign_steps || []).sort((a, b) => a.step_number - b.step_number);

  const STATUS_FILTERS = ['all', 'active', 'completed', 'replied', 'bounced', 'blacklisted', 'unsubscribed', 'removed'];

  return (
    <div className="p-8 fade-in">
      {showImport && <ImportModal campaignId={id} onClose={() => setShowImport(false)} onDone={load} />}

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/campaigns')} className="p-2 rounded-lg hover:bg-base-800 text-gray-500 hover:text-white transition-colors">
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display font-700 text-2xl text-white">{campaign.name}</h1>
              <span className={`badge badge-${campaign.status}`}>{campaign.status}</span>
            </div>
            <p className="text-gray-500 text-sm mt-0.5">{total} contacts · {steps.length} email steps · {campaign.daily_cap}/day cap</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to={`/campaigns/${id}/edit`} className="btn-secondary">
            <Edit size={14} /> Edit
          </Link>
          <button onClick={() => setShowImport(true)} className="btn-secondary">
            <Upload size={14} /> Import
          </button>
          {campaign.status === 'draft' && (
            <button onClick={handleLaunch} disabled={launching} className="btn-primary">
              <Play size={14} /> {launching ? 'Launching...' : 'Launch Campaign'}
            </button>
          )}
          {campaign.status === 'active' && (
            <button onClick={handlePause} className="btn-secondary">
              <Pause size={14} /> Pause
            </button>
          )}
          {campaign.status === 'paused' && (
            <button onClick={handleResume} className="btn-primary">
              <Play size={14} /> Resume
            </button>
          )}
        </div>
      </div>

      {/* Sequence steps preview */}
      <div className="card mb-6">
        <h3 className="text-sm font-medium text-white mb-4">Sequence</h3>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2 flex-shrink-0">
              <div className="bg-base-900 border border-base-700 rounded-lg px-4 py-2.5 min-w-[140px]">
                <div className="text-xs text-accent font-medium mb-0.5">Email {i + 1}</div>
                <div className="text-sm text-white truncate max-w-[120px]">{s.subject || '(no subject)'}</div>
                {i > 0 && <div className="text-xs text-gray-600 mt-0.5">After {s.delay_days}d</div>}
              </div>
              {i < steps.length - 1 && <div className="text-gray-700">→</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Contacts table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-white flex items-center gap-2">
            <Users size={15} className="text-accent" /> Contacts ({total})
          </h3>
          <div className="flex items-center gap-1.5 flex-wrap">
            {STATUS_FILTERS.map(s => (
              <button
                key={s}
                onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`text-xs px-2.5 py-1 rounded-full border transition-all ${statusFilter === s ? 'bg-accent/15 border-accent/30 text-accent' : 'border-base-600 text-gray-500 hover:text-white hover:border-base-500'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {contacts.length === 0 ? (
          <div className="text-center py-10">
            <Users size={28} className="text-gray-700 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No contacts {statusFilter !== 'all' ? `with status "${statusFilter}"` : 'yet'}</p>
            {statusFilter === 'all' && (
              <button onClick={() => setShowImport(true)} className="btn-primary mt-4 mx-auto w-fit">
                <Upload size={14} /> Import Contacts
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-base-700">
                    <th className="text-left py-2.5 px-2 text-xs text-gray-500 font-medium uppercase tracking-wider">Email</th>
                    <th className="text-left py-2.5 px-2 text-xs text-gray-500 font-medium uppercase tracking-wider">Name</th>
                    <th className="text-left py-2.5 px-2 text-xs text-gray-500 font-medium uppercase tracking-wider">Company</th>
                    <th className="text-left py-2.5 px-2 text-xs text-gray-500 font-medium uppercase tracking-wider">Status</th>
                    <th className="text-left py-2.5 px-2 text-xs text-gray-500 font-medium uppercase tracking-wider">Step</th>
                    <th className="text-left py-2.5 px-2 text-xs text-gray-500 font-medium uppercase tracking-wider">Next Send</th>
                    <th className="text-left py-2.5 px-2 text-xs text-gray-500 font-medium uppercase tracking-wider">Inbox</th>
                    <th className="py-2.5 px-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-base-800">
                  {contacts.map(c => (
                    <tr key={c.id} className="hover:bg-base-700/30 transition-colors">
                      <td className="py-3 px-2 text-gray-300 font-mono text-xs">{c.email}</td>
                      <td className="py-3 px-2 text-gray-300">{[c.first_name, c.last_name].filter(Boolean).join(' ') || '-'}</td>
                      <td className="py-3 px-2 text-gray-400 text-xs">{c.company || '-'}</td>
                      <td className="py-3 px-2"><span className={`badge badge-${c.status}`}>{c.status}</span></td>
                      <td className="py-3 px-2 text-gray-400 text-xs">{c.current_step > 0 ? `Step ${c.current_step}` : 'Not started'}</td>
                      <td className="py-3 px-2 text-gray-400 text-xs">
                        {c.next_send_at ? new Date(c.next_send_at).toLocaleDateString() : '-'}
                      </td>
                      <td className="py-3 px-2 text-gray-500 text-xs font-mono">{c.assigned_inbox?.split('@')[1] || '-'}</td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleRemoveContact(c.id)} title="Remove from sequence" className="p-1 rounded hover:bg-rose-500/15 text-gray-600 hover:text-rose-400 transition-colors">
                            <XCircle size={13} />
                          </button>
                          <button onClick={() => handleBlacklist(c.id)} title="Blacklist" className="p-1 rounded hover:bg-rose-500/15 text-gray-600 hover:text-rose-400 transition-colors">
                            <Ban size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-4 pt-4 border-t border-base-700">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-30">
                  <ChevronLeft size={13} />
                </button>
                <span className="text-xs text-gray-500">Page {page} of {totalPages}</span>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-30">
                  <ChevronRight size={13} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
