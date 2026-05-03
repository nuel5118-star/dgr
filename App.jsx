import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Mail, Users, Ban, Inbox, Settings, BarChart3, Zap } from 'lucide-react';
import Dashboard from './pages/Dashboard.jsx';
import Campaigns from './pages/Campaigns.jsx';
import CampaignBuilder from './pages/CampaignBuilder.jsx';
import CampaignDetail from './pages/CampaignDetail.jsx';
import BlacklistPage from './pages/BlacklistPage.jsx';
import InboxesPage from './pages/InboxesPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/campaigns', icon: Mail, label: 'Campaigns' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/inboxes', icon: Inbox, label: 'Inboxes' },
  { to: '/blacklist', icon: Ban, label: 'Blacklist' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

function Sidebar() {
  return (
    <aside className="w-56 min-h-screen bg-base-900 border-r border-base-700 flex flex-col fixed left-0 top-0 z-40">
      <div className="p-5 border-b border-base-700">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <div>
            <div className="font-display font-700 text-white text-sm leading-tight">CipherMail</div>
            <div className="text-xs text-gray-500">Sequencer</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 flex flex-col gap-0.5">
        {NAV.map(({ to, icon: Icon, label, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-accent/15 text-accent border border-accent/20'
                  : 'text-gray-400 hover:text-white hover:bg-base-800'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-base-700">
        <div className="text-xs text-gray-600">v1.0.0 — Production</div>
      </div>
    </aside>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex">
        <Sidebar />
        <main className="ml-56 flex-1 min-h-screen">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/campaigns" element={<Campaigns />} />
            <Route path="/campaigns/new" element={<CampaignBuilder />} />
            <Route path="/campaigns/:id/edit" element={<CampaignBuilder />} />
            <Route path="/campaigns/:id" element={<CampaignDetail />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/inboxes" element={<InboxesPage />} />
            <Route path="/blacklist" element={<BlacklistPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
