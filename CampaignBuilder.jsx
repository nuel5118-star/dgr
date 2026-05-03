import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import {
  Plus, Trash2, Eye, EyeOff, ChevronDown, ChevronUp, AlertTriangle,
  Mail, Clock, Save, ArrowLeft, Zap, User
} from 'lucide-react';

const VARS = ['{{first_name}}', '{{last_name}}', '{{company}}', '{{city}}', '{{phone}}'];

const DEFAULT_STEP = { subject: '', body: '', delay_days: 2 };

function VariableButton({ label, onInsert }) {
  return (
    <button
      type="button"
      onClick={() => onInsert(label)}
      className="text-xs px-2 py-1 rounded bg-base-700 hover:bg-accent/20 hover:text-accent border border-base-600 hover:border-accent/40 text-gray-400 transition-all font-mono"
    >
      {label}
    </button>
  );
}

function StepEditor({ step, index, total, onChange, onRemove, onMoveUp, onMoveDown }) {
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [previewContact, setPreviewContact] = useState({ first_name: 'John', last_name: 'Smith', company: 'Acme Plumbing', city: 'Chicago', phone: '312-555-0123' });
  const [missingVars, setMissingVars] = useState([]);
  const subjectRef = useRef(null);
  const bodyRef = useRef(null);
  const [activeField, setActiveField] = useState('body');

  const insertVar = (v) => {
    const ref = activeField === 'subject' ? subjectRef : bodyRef;
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = el.value;
    const newVal = val.slice(0, start) + v + val.slice(end);
    onChange({ ...step, [activeField]: newVal });
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + v.length, start + v.length);
    }, 0);
  };

  const handlePreview = async () => {
    if (!showPreview) {
      const res = await api.preview(step.subject, step.body, previewContact).catch(() => null);
      if (res) { setPreviewData(res); setMissingVars(res.missingVars || []); }
    }
    setShowPreview(!showPreview);
  };

  const updatePreview = async () => {
    const res = await api.preview(step.subject, step.body, previewContact).catch(() => null);
    if (res) { setPreviewData(res); setMissingVars(res.missingVars || []); }
  };

  return (
    <div className="card border-base-600 relative">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center text-accent text-xs font-display font-700">
            {index + 1}
          </div>
          <div>
            <span className="text-sm font-medium text-white">Email {index + 1}</span>
            {index > 0 && (
              <span className="text-xs text-gray-500 ml-2">
                sends {step.delay_days} business day{step.delay_days !== 1 ? 's' : ''} after email {index}
              </span>
            )}
            {index === 0 && <span className="text-xs text-gray-500 ml-2">first email in sequence</span>}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => onMoveUp(index)} disabled={index === 0} className="p-1.5 rounded hover:bg-base-700 text-gray-500 hover:text-white disabled:opacity-30 transition-colors">
            <ChevronUp size={14} />
          </button>
          <button type="button" onClick={() => onMoveDown(index)} disabled={index === total - 1} className="p-1.5 rounded hover:bg-base-700 text-gray-500 hover:text-white disabled:opacity-30 transition-colors">
            <ChevronDown size={14} />
          </button>
          <button type="button" onClick={handlePreview} className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-all ${showPreview ? 'bg-accent/15 border-accent/40 text-accent' : 'border-base-600 text-gray-400 hover:border-accent/30 hover:text-white'}`}>
            {showPreview ? <EyeOff size={12} /> : <Eye size={12} />}
            Preview
          </button>
          {total > 1 && (
            <button type="button" onClick={() => onRemove(index)} className="p-1.5 rounded hover:bg-rose-500/15 text-gray-500 hover:text-rose-400 transition-colors">
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Variable buttons */}
      <div className="flex items-center gap-1.5 mb-3 flex-wrap">
        <span className="text-xs text-gray-600">Insert:</span>
        {VARS.map(v => <VariableButton key={v} label={v} onInsert={insertVar} />)}
        <span className="text-xs text-gray-600 ml-2">Click field first, then insert</span>
      </div>

      {/* Subject */}
      <div className="mb-3">
        <label className="text-xs text-gray-500 uppercase tracking-wider mb-1.5 block">Subject Line</label>
        <input
          ref={subjectRef}
          className="input text-sm"
          placeholder="e.g. Hey {{first_name}}, quick question about {{company}}"
          value={step.subject}
          onChange={e => onChange({ ...step, subject: e.target.value })}
          onFocus={() => setActiveField('subject')}
        />
      </div>

      {/* Body */}
      <div className="mb-4">
        <label className="text-xs text-gray-500 uppercase tracking-wider mb-1.5 block">Email Body</label>
        <textarea
          ref={bodyRef}
          className="input text-sm"
          style={{ minHeight: 160 }}
          placeholder="Write your email here. Use {{first_name}}, {{company}} etc for personalization..."
          value={step.body}
          onChange={e => onChange({ ...step, body: e.target.value })}
          onFocus={() => setActiveField('body')}
        />
      </div>

      {/* Delay */}
      {index > 0 && (
        <div className="flex items-center gap-3 mb-0">
          <Clock size={14} className="text-gray-500" />
          <label className="text-xs text-gray-400">Wait</label>
          <input
            type="number"
            min="1"
            max="30"
            className="input w-20 text-sm text-center"
            value={step.delay_days}
            onChange={e => onChange({ ...step, delay_days: parseInt(e.target.value) || 2 })}
          />
          <label className="text-xs text-gray-400">business days before sending</label>
        </div>
      )}

      {/* Missing vars warning */}
      {missingVars.length > 0 && (
        <div className="mt-3 flex items-center gap-2 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
          <AlertTriangle size={12} />
          Variables with no fallback: {missingVars.join(', ')} — will use default text if contact data is missing
        </div>
      )}

      {/* Preview panel */}
      {showPreview && (
        <div className="mt-4 border-t border-base-600 pt-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-500 uppercase tracking-wider">Preview with contact data</span>
            <button type="button" onClick={updatePreview} className="text-xs text-accent hover:text-accent-hover">Refresh</button>
          </div>
          {/* Contact editor */}
          <div className="grid grid-cols-3 gap-2 mb-4 p-3 bg-base-900 rounded-lg border border-base-700">
            <div className="text-xs text-gray-500 col-span-3 mb-1 flex items-center gap-1"><User size={11} /> Test contact data</div>
            {Object.entries(previewContact).map(([k, v]) => (
              <div key={k}>
                <label className="text-xs text-gray-600 block mb-0.5">{k}</label>
                <input
                  className="input text-xs py-1"
                  value={v}
                  onChange={e => setPreviewContact(p => ({ ...p, [k]: e.target.value }))}
                  onBlur={updatePreview}
                />
              </div>
            ))}
          </div>
          {previewData && (
            <div className="bg-base-900 rounded-xl border border-base-700 overflow-hidden">
              <div className="border-b border-base-700 px-4 py-3">
                <div className="text-xs text-gray-500 mb-0.5">Subject</div>
                <div className="text-sm text-white font-medium">{previewData.subject || '(empty subject)'}</div>
              </div>
              <div className="px-4 py-4">
                <div className="text-xs text-gray-500 mb-2">Body</div>
                <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{previewData.body || '(empty body)'}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function CampaignBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [steps, setSteps] = useState([{ ...DEFAULT_STEP }]);
  const [dailyCap, setDailyCap] = useState(500);
  const [perInboxCap, setPerInboxCap] = useState(100);
  const [sendHourStart, setSendHourStart] = useState(9);
  const [sendHourEnd, setSendHourEnd] = useState(17);
  const [skipWeekends, setSkipWeekends] = useState(true);
  const [timezone, setTimezone] = useState('America/New_York');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      api.getCampaign(id).then(c => {
        setName(c.name);
        setDailyCap(c.daily_cap || 500);
        setPerInboxCap(c.per_inbox_cap || 100);
        setSendHourStart(c.send_hour_start || 9);
        setSendHourEnd(c.send_hour_end || 17);
        setSkipWeekends(c.skip_weekends !== false);
        setTimezone(c.timezone || 'America/New_York');
        const sorted = (c.campaign_steps || []).sort((a, b) => a.step_number - b.step_number);
        setSteps(sorted.length > 0 ? sorted.map(s => ({ subject: s.subject, body: s.body, delay_days: s.delay_days })) : [{ ...DEFAULT_STEP }]);
      }).finally(() => setLoading(false));
    }
  }, [id]);

  const addStep = () => {
    if (steps.length >= 10) return;
    setSteps(s => [...s, { ...DEFAULT_STEP }]);
  };

  const removeStep = (i) => setSteps(s => s.filter((_, idx) => idx !== i));

  const updateStep = (i, updated) => setSteps(s => s.map((step, idx) => idx === i ? updated : step));

  const moveUp = (i) => {
    if (i === 0) return;
    setSteps(s => { const a = [...s]; [a[i-1], a[i]] = [a[i], a[i-1]]; return a; });
  };

  const moveDown = (i) => {
    if (i === steps.length - 1) return;
    setSteps(s => { const a = [...s]; [a[i], a[i+1]] = [a[i+1], a[i]]; return a; });
  };

  const validate = () => {
    if (!name.trim()) return 'Campaign name is required';
    for (let i = 0; i < steps.length; i++) {
      if (!steps[i].subject.trim()) return `Email ${i + 1} is missing a subject`;
      if (!steps[i].body.trim()) return `Email ${i + 1} is missing a body`;
    }
    return null;
  };

  const save = async () => {
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    setSaving(true);
    try {
      const payload = { name, steps, daily_cap: dailyCap, per_inbox_cap: perInboxCap, send_hour_start: sendHourStart, send_hour_end: sendHourEnd, skip_weekends: skipWeekends, timezone };
      if (isEdit) {
        await api.updateCampaign(id, payload);
      } else {
        const c = await api.createCampaign(payload);
        navigate(`/campaigns/${c.id}`);
        return;
      }
      navigate(`/campaigns/${id}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  const TIMEZONES = ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Phoenix', 'Europe/London', 'Europe/Paris', 'Asia/Dubai', 'Asia/Lagos'];

  return (
    <div className="p-8 fade-in max-w-3xl">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-base-800 text-gray-500 hover:text-white transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-display font-700 text-2xl text-white">{isEdit ? 'Edit Campaign' : 'New Campaign'}</h1>
          <p className="text-gray-500 text-sm mt-0.5">Build your email sequence</p>
        </div>
      </div>

      {/* Campaign name */}
      <div className="card mb-5">
        <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">Campaign Name</label>
        <input
          className="input text-base font-medium"
          placeholder="e.g. Roofing Contractors Q2"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </div>

      {/* Sending rules */}
      <div className="card mb-5">
        <h3 className="text-sm font-medium text-white mb-4 flex items-center gap-2"><Zap size={14} className="text-accent" />Sending Rules</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">Daily cap (total)</label>
            <input type="number" className="input" value={dailyCap} onChange={e => setDailyCap(parseInt(e.target.value) || 500)} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">Cap per inbox</label>
            <input type="number" className="input" value={perInboxCap} onChange={e => setPerInboxCap(parseInt(e.target.value) || 100)} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">Send window start (hour)</label>
            <input type="number" min="0" max="23" className="input" value={sendHourStart} onChange={e => setSendHourStart(parseInt(e.target.value) || 9)} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">Send window end (hour)</label>
            <input type="number" min="0" max="23" className="input" value={sendHourEnd} onChange={e => setSendHourEnd(parseInt(e.target.value) || 17)} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">Timezone</label>
            <select className="input" value={timezone} onChange={e => setTimezone(e.target.value)}>
              {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3 pt-5">
            <input type="checkbox" id="skipWeekends" checked={skipWeekends} onChange={e => setSkipWeekends(e.target.checked)} className="w-4 h-4 accent-accent" />
            <label htmlFor="skipWeekends" className="text-sm text-gray-300">Skip weekends</label>
          </div>
        </div>
      </div>

      {/* Steps */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-700 text-white text-lg flex items-center gap-2">
            <Mail size={16} className="text-accent" /> Email Sequence
            <span className="text-sm font-normal text-gray-500">({steps.length} email{steps.length !== 1 ? 's' : ''})</span>
          </h2>
        </div>

        {/* Sequence preview timeline */}
        <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-2">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center gap-2 flex-shrink-0">
              <div className={`flex flex-col items-center px-3 py-2 rounded-lg border text-xs ${s.subject ? 'border-accent/30 bg-accent/10 text-accent' : 'border-base-600 bg-base-800 text-gray-500'}`}>
                <Mail size={11} className="mb-0.5" />
                Email {i + 1}
                {i > 0 && <span className="text-gray-600 text-xs mt-0.5">D+{s.delay_days}</span>}
              </div>
              {i < steps.length - 1 && <div className="text-gray-700 text-xs">→</div>}
            </div>
          ))}
          {steps.length < 10 && (
            <button type="button" onClick={addStep} className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-base-600 hover:border-accent/40 text-gray-600 hover:text-accent text-xs transition-all">
              <Plus size={11} /> Add
            </button>
          )}
        </div>

        <div className="flex flex-col gap-4">
          {steps.map((step, i) => (
            <StepEditor
              key={i}
              step={step}
              index={i}
              total={steps.length}
              onChange={updated => updateStep(i, updated)}
              onRemove={removeStep}
              onMoveUp={moveUp}
              onMoveDown={moveDown}
            />
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-4 py-3 mb-4 text-sm">
          <AlertTriangle size={14} /> {error}
        </div>
      )}

      <div className="flex items-center justify-between">
        <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
          Cancel
        </button>
        <button type="button" onClick={save} disabled={saving} className="btn-primary">
          <Save size={15} /> {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Campaign'}
        </button>
      </div>
    </div>
  );
}
