import { useState, useEffect } from 'react';
import { api } from '../lib/api.js';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { TrendingUp, Mail, Eye, MessageCircle, MousePointer } from 'lucide-react';

const DATE_OPTS = [
  { label: 'Today', value: 'today' },
  { label: '7 Days', value: 'week' },
  { label: '30 Days', value: 'month' },
  { label: 'All Time', value: 'all' },
];

function StatPill({ label, value, sub, icon: Icon, color }) {
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-500 uppercase tracking-wider">{label}</span>
        <Icon size={14} className={color} />
      </div>
      <div className="text-3xl font-display font-700 text-white">{value}</div>
      {sub && <div className="text-xs text-gray-500 mt-1">{sub}</div>}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-base-800 border border-base-600 rounded-xl p-3 shadow-xl">
      <p className="text-xs text-gray-400 mb-2">{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-gray-400 capitalize">{p.dataKey}:</span>
          <span className="text-white font-medium">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const [date, setDate] = useState('week');
  const [campaigns, setCampaigns] = useState([]);
  const [campaignId, setCampaignId] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCampaigns().then(c => setCampaigns(c || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { date };
    if (campaignId) params.campaign_id = campaignId;
    api.getAnalytics(params).then(a => setAnalytics(a)).finally(() => setLoading(false));
  }, [date, campaignId]);

  const t = analytics?.totals || {};
  const r = analytics?.rates || {};

  return (
    <div className="p-8 fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-700 text-2xl text-white">Analytics</h1>
          <p className="text-gray-500 text-sm mt-1">Track your email performance</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            className="input w-48 text-sm"
            value={campaignId}
            onChange={e => setCampaignId(e.target.value)}
          >
            <option value="">All Campaigns</option>
            {campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <div className="flex items-center gap-1 bg-base-800 border border-base-600 rounded-lg p-1">
            {DATE_OPTS.map(o => (
              <button
                key={o.value}
                onClick={() => setDate(o.value)}
                className={`text-xs px-3 py-1.5 rounded-md transition-all ${date === o.value ? 'bg-accent text-white' : 'text-gray-400 hover:text-white'}`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4 mb-8">
        <StatPill label="Sent" value={t.sends || 0} icon={Mail} color="text-accent" />
        <StatPill label="Opens" value={t.opens || 0} sub={`${r.open_rate || 0}% rate`} icon={Eye} color="text-sky-400" />
        <StatPill label="Clicks" value={t.clicks || 0} sub={`${r.click_rate || 0}% rate`} icon={MousePointer} color="text-emerald-400" />
        <StatPill label="Replies" value={t.replies || 0} sub={`${r.reply_rate || 0}% rate`} icon={MessageCircle} color="text-rose-400" />
        <StatPill label="Total Events" value={t.total || 0} icon={TrendingUp} color="text-amber-400" />
      </div>

      {/* Daily chart */}
      <div className="card mb-6">
        <h3 className="text-sm font-medium text-white mb-5">Daily Activity</h3>
        {loading ? (
          <div className="h-48 flex items-center justify-center text-gray-600">Loading chart...</div>
        ) : analytics?.daily?.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={analytics.daily} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a35" />
              <XAxis dataKey="date" tick={{ fill: '#555', fontSize: 11 }} />
              <YAxis tick={{ fill: '#555', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#888' }} />
              <Line type="monotone" dataKey="sends" stroke="#7c6af7" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="opens" stroke="#38bdf8" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="replies" stroke="#fb7185" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-48 flex items-center justify-center text-gray-600 text-sm">No data for this period</div>
        )}
      </div>

      {/* Inbox breakdown */}
      {analytics?.inboxes?.length > 0 && (
        <div className="card">
          <h3 className="text-sm font-medium text-white mb-5">Inbox Performance</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={analytics.inboxes} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a35" />
              <XAxis dataKey="inbox" tick={{ fill: '#555', fontSize: 10 }} />
              <YAxis tick={{ fill: '#555', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#888' }} />
              <Bar dataKey="sends" fill="#7c6af7" radius={[3, 3, 0, 0]} />
              <Bar dataKey="opens" fill="#38bdf8" radius={[3, 3, 0, 0]} />
              <Bar dataKey="replies" fill="#fb7185" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
