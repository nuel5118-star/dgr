import { useState, useEffect } from 'react';
import { api } from '../lib/api.js';
import { Save, CheckCircle, AlertCircle, Link, Clock, Shield, Zap } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    webhook_url: '',
    daily_cap: 500,
    per_inbox_cap: 100,
    send_hour_start: 9,
    send_hour_end: 17,
    skip_weekends: true,
    timezone: 'America/New_York'
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    api.getSettings().then(s => {
      if (s) setSettings(prev => ({ ...prev, ...s }));
    }).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await api.updateSettings(settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!settings.webhook_url) { setError('Enter a webhook URL first'); return; }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(settings.webhook_url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: 'test@example.com',
          subject: 'Test from CipherMail Sequencer',
          body: 'This is a test webhook call from your CipherMail sequencer.',
          inbox: 'test@yourdomain.com'
        })
      });
      setTestResult({ ok: res.ok, status: res.status });
    } catch (e) {
      setTestResult({ ok: false, error: e.message });
    } finally {
      setTesting(false);
    }
  };

  const set = (key, val) => setSettings(s => ({ ...s, [key]: val }));

  const TIMEZONES = [
    'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
    'America/Phoenix', 'Europe/London', 'Europe/Paris', 'Europe/Berlin',
    'Asia/Dubai', 'Africa/Lagos', 'Africa/Nairobi', 'Asia/Kolkata', 'Asia/Singapore'
  ];

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="p-8 fade-in max-w-2xl">
      <div className="mb-8">
        <h1 className="font-display font-700 text-2xl text-white">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Configure your sequencer defaults</p>
      </div>

      {/* Webhook */}
      <div className="card mb-5">
        <h3 className="text-sm font-medium text-white mb-1 flex items-center gap-2">
          <Link size={14} className="text-accent" /> Webhook URL
        </h3>
        <p className="text-xs text-gray-500 mb-4">The endpoint that receives send instructions. Must accept POST with to, subject, body, inbox fields.</p>
        <div className="flex gap-2">
          <input
            className="input flex-1 font-mono text-sm"
            placeholder="https://your-webhook.com/send"
            value={settings.webhook_url || ''}
            onChange={e => set('webhook_url', e.target.value)}
          />
          <button onClick={handleTest} disabled={testing} className="btn-secondary whitespace-nowrap">
            {testing ? 'Testing...' : 'Test'}
          </button>
        </div>
        {testResult && (
          <div className={`mt-2 text-xs flex items-center gap-2 px-3 py-2 rounded-lg border ${testResult.ok ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
            {testResult.ok ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
            {testResult.ok ? `Webhook responded with ${testResult.status} — all good!` : `Failed: ${testResult.error || `Status ${testResult.status}`}`}
          </div>
        )}
      </div>

      {/* Sending defaults */}
      <div className="card mb-5">
        <h3 className="text-sm font-medium text-white mb-1 flex items-center gap-2">
          <Zap size={14} className="text-accent" /> Sending Defaults
        </h3>
        <p className="text-xs text-gray-500 mb-4">These apply to all campaigns unless overridden per campaign.</p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">Total daily cap</label>
            <input type="number" className="input" value={settings.daily_cap} onChange={e => set('daily_cap', parseInt(e.target.value) || 500)} />
            <p className="text-xs text-gray-600 mt-1">Max emails across all inboxes per day</p>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">Per inbox cap</label>
            <input type="number" className="input" value={settings.per_inbox_cap} onChange={e => set('per_inbox_cap', parseInt(e.target.value) || 100)} />
            <p className="text-xs text-gray-600 mt-1">Max emails per single inbox per day</p>
          </div>
        </div>
      </div>

      {/* Timing */}
      <div className="card mb-5">
        <h3 className="text-sm font-medium text-white mb-1 flex items-center gap-2">
          <Clock size={14} className="text-accent" /> Send Window
        </h3>
        <p className="text-xs text-gray-500 mb-4">Emails only go out during these hours. Uses 24h format.</p>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">Start hour (e.g. 9 = 9am)</label>
            <input type="number" min="0" max="23" className="input" value={settings.send_hour_start} onChange={e => set('send_hour_start', parseInt(e.target.value))} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">End hour (e.g. 17 = 5pm)</label>
            <input type="number" min="0" max="23" className="input" value={settings.send_hour_end} onChange={e => set('send_hour_end', parseInt(e.target.value))} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">Timezone</label>
            <select className="input" value={settings.timezone} onChange={e => set('timezone', e.target.value)}>
              {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3 pt-5">
            <input type="checkbox" id="skipWeekends" checked={settings.skip_weekends} onChange={e => set('skip_weekends', e.target.checked)} className="w-4 h-4 accent-accent" />
            <label htmlFor="skipWeekends" className="text-sm text-gray-300">Skip weekends</label>
          </div>
        </div>
      </div>

      {/* Supabase info */}
      <div className="card mb-6 border-accent/20 bg-accent/5">
        <h3 className="text-sm font-medium text-white mb-1 flex items-center gap-2">
          <Shield size={14} className="text-accent" /> Database
        </h3>
        <p className="text-xs text-gray-400">Connected to Supabase — <span className="font-mono text-accent">rgqaptfxmcvuptfuwike</span></p>
        <p className="text-xs text-gray-600 mt-1">All data, contacts, campaigns and events are stored here. Unlimited event tracking — no cap.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-4 py-3 mb-4 text-sm">
          <AlertCircle size={14} /> {error}
        </div>
      )}

      <button onClick={handleSave} disabled={saving} className="btn-primary w-full justify-center py-3">
        {saved ? <><CheckCircle size={15} /> Saved!</> : <><Save size={15} /> {saving ? 'Saving...' : 'Save Settings'}</>}
      </button>
    </div>
  );
}
