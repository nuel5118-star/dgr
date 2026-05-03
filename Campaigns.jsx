import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { Plus, Play, Pause, Trash2, ArrowRight, Mail, Users, ChevronRight } from 'lucide-react';

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => api.getCampaigns().then(c => setCampaigns(c || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handlePause = async (e, id) => {
    e.preventDefault();
    await api.pauseCampaign(id);
    load();
  };

  const handleResume = async (e, id) => {
    e.preventDefault();
    await api.resumeCampaign(id);
    load();
  };

  const handleDelete = async (e, id, name) => {
    e.preventDefault();
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    await api.deleteCampaign(id);
    load();
  };

  return (
    <div className="p-8 fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-700 text-2xl text-white">Campaigns</h1>
          <p className="text-gray-500 text-sm mt-1">{campaigns.length} total campaigns</p>
        </div>
        <Link to="/campaigns/new" className="btn-primary">
          <Plus size={16} /> New Campaign
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading...</div>
      ) : campaigns.length === 0 ? (
        <div className="card text-center py-16">
          <Mail size={40} className="text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 font-medium mb-1">No campaigns yet</p>
          <p className="text-gray-600 text-sm mb-6">Create your first campaign to start sending sequences</p>
          <Link to="/campaigns/new" className="btn-primary mx-auto w-fit">
            <Plus size={14} /> Create Campaign
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {campaigns.map(c => {
            const contacts = c.contacts?.[0]?.count || 0;
            const steps = c.campaign_steps?.length || 0;
            return (
              <Link key={c.id} to={`/campaigns/${c.id}`} className="card hover:border-accent/30 transition-all duration-200 hover:bg-base-700/50 group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      c.status === 'active' ? 'bg-emerald-500/15' :
                      c.status === 'paused' ? 'bg-amber-500/15' : 'bg-gray-500/15'
                    }`}>
                      <Mail size={18} className={
                        c.status === 'active' ? 'text-emerald-400' :
                        c.status === 'paused' ? 'text-amber-400' : 'text-gray-500'
                      } />
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-medium text-white text-sm">{c.name}</span>
                        <span className={`badge badge-${c.status}`}>{c.status}</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-3">
                        <span className="flex items-center gap-1"><Mail size={11} />{steps} email steps</span>
                        <span className="flex items-center gap-1"><Users size={11} />{contacts} contacts</span>
                        <span>Cap: {c.daily_cap}/day</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {c.status === 'active' && (
                      <button onClick={e => handlePause(e, c.id)} className="btn-secondary text-xs py-1.5 px-3">
                        <Pause size={12} /> Pause
                      </button>
                    )}
                    {c.status === 'paused' && (
                      <button onClick={e => handleResume(e, c.id)} className="btn-primary text-xs py-1.5 px-3">
                        <Play size={12} /> Resume
                      </button>
                    )}
                    <Link to={`/campaigns/${c.id}/edit`} onClick={e => e.stopPropagation()} className="btn-secondary text-xs py-1.5 px-3">
                      Edit
                    </Link>
                    <button onClick={e => handleDelete(e, c.id, c.name)} className="btn-danger text-xs py-1.5 px-3">
                      <Trash2 size={12} />
                    </button>
                    <ChevronRight size={16} className="text-gray-600 group-hover:text-accent transition-colors ml-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
