import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { Mail, TrendingUp, Users, MessageCircle, Play, Pause, Plus, ArrowRight, Activity } from 'lucide-react';

function StatCard({ label, value, sub, color, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-gray-500 uppercase tracking-wider">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          <Icon size={15} />
        </div>
      </div>
      <div className="text-3xl font-display font-700 text-white">{value}</div>
      {sub && <div className="text-xs text-gray-500 mt-1">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const [campaigns, setCampaigns] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getCampaigns(), api.getAnalytics({ date: 'today' })])
      .then(([c, a]) => { setCampaigns(c || []); setAnalytics(a); })
      .finally(() => setLoading(false));
  }, []);

  const active = campaigns.filter(c => c.status === 'active').length;
  const paused = campaigns.filter(c => c.status === 'paused').length;

  return (
    <div className="p-8 fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-700 text-2xl text-white">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Overview of your sending activity</p>
        </div>
        <Link to="/campaigns/new" className="btn-primary">
          <Plus size={16} /> New Campaign
        </Link>
      </div>

      {/* Today's stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard label="Sent Today" value={analytics?.totals?.sends || 0} sub="emails dispatched" color="bg-accent/15 text-accent" icon={Mail} />
        <StatCard label="Opens Today" value={analytics?.totals?.opens || 0} sub={`${analytics?.rates?.open_rate || 0}% open rate`} color="bg-sky-500/15 text-sky-400" icon={Activity} />
        <StatCard label="Replies Today" value={analytics?.totals?.replies || 0} sub={`${analytics?.rates?.reply_rate || 0}% reply rate`} color="bg-emerald-500/15 text-emerald-400" icon={MessageCircle} />
        <StatCard label="Active Campaigns" value={active} sub={`${paused} paused`} color="bg-amber-500/15 text-amber-400" icon={TrendingUp} />
      </div>

      {/* Campaigns list */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-700 text-white text-lg">Campaigns</h2>
          <Link to="/campaigns" className="text-xs text-accent hover:text-accent-hover flex items-center gap-1">
            View all <ArrowRight size={12} />
          </Link>
        </div>
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading...</div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-12">
            <Mail size={32} className="text-gray-700 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No campaigns yet</p>
            <Link to="/campaigns/new" className="btn-primary mt-4 mx-auto w-fit">
              <Plus size={14} /> Create your first campaign
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-base-700">
            {campaigns.slice(0, 8).map(c => (
              <Link key={c.id} to={`/campaigns/${c.id}`} className="flex items-center justify-between py-3.5 hover:bg-base-700/30 px-2 rounded-lg transition-colors -mx-2">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${c.status === 'active' ? 'bg-emerald-400 pulse-glow' : c.status === 'paused' ? 'bg-amber-400' : 'bg-gray-600'}`} />
                  <div>
                    <div className="text-sm font-medium text-white">{c.name}</div>
                    <div className="text-xs text-gray-500">{c.campaign_steps?.length || 0} steps</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge badge-${c.status}`}>{c.status}</span>
                  <ArrowRight size={14} className="text-gray-600" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
