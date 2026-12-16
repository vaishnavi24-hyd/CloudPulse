
import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

import {
  Activity,
  LayoutDashboard,
  Server,
  Radio,
  Bell,
  GitBranch,
  ClipboardList,
  History,
  Search,
  Settings,
  UserCircle,
  Menu,
  ChevronDown,
  Cloud,
  Plus,
  ArrowUpRight,
  CircleCheck,
  AlertTriangle,
  XCircle,
  RefreshCw
} from 'lucide-react';

import Infrastructure from './pages/Infrastructure';
import LiveMonitoring from './pages/LiveMonitoring';
import AlertIntelligence from './pages/AlertIntelligence';
import IncidentManagement from './pages/IncidentManagement';
import DependencyMap from './pages/DependencyMap';
import AuditActivity from './pages/AuditActivity';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API,
  timeout: 10000
});

const navigation = [
  { name: 'Command Center', icon: LayoutDashboard },
  { name: 'Infrastructure', icon: Server },
  { name: 'Live Monitoring', icon: Radio },
  { name: 'Alert Intelligence', icon: Bell },
  { name: 'Dependency Map', icon: GitBranch },
  { name: 'Incidents', icon: ClipboardList },
  { name: 'Audit & Activity', icon: History }
];

const extractArray = (response) => {
  const payload = response?.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.results)) return payload.results;
  return [];
};

function Dashboard({ setActivePage }) {
  const [resources, setResources] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [metrics, setMetrics] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    const endpoints = [
      '/resources',
      '/alerts',
      '/incidents',
      '/monitoring/latest',
      '/audit'
    ];

    try {
      const results = await Promise.allSettled(
        endpoints.map(endpoint => api.get(endpoint))
      );

      const failures = results.filter(result => result.status === 'rejected');

      if (failures.length === results.length) {
        throw new Error('Unable to connect to the CloudPulse backend.');
      }

      const getResult = (index) =>
        results[index].status === 'fulfilled'
          ? extractArray(results[index].value)
          : [];

      setResources(getResult(0));
      setAlerts(getResult(1));
      setIncidents(getResult(2));
      setMetrics(getResult(3));
      setAuditLogs(getResult(4));

      if (failures.length > 0) {
        setError('Some dashboard information could not be loaded.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const healthyCount = resources.filter(
    resource => resource.status === 'Healthy'
  ).length;

  const warningCount = resources.filter(
    resource => resource.status === 'Warning'
  ).length;

  const criticalCount = resources.filter(
    resource => resource.status === 'Critical'
  ).length;

  const totalResources = resources.length;

  const activeAlerts = alerts.filter(
    alert => !['Resolved'].includes(alert.status)
  );

  const activeIncidents = incidents.filter(
    incident => !['Resolved', 'Closed'].includes(incident.status)
  );

  const criticalIncidents = activeIncidents.filter(
    incident => incident.severity === 'Critical'
  ).length;

  const healthPercentage = totalResources
    ? Math.round((healthyCount / totalResources) * 100)
    : 0;

  const providerNames = ['AWS', 'Azure', 'OCI'];

  const providerColors = {
    AWS: 'bg-orange-400',
    Azure: 'bg-blue-400',
    OCI: 'bg-red-400'
  };

  const providerDetails = {
    AWS: 'Amazon Web Services',
    Azure: 'Microsoft Azure',
    OCI: 'Oracle Cloud Infrastructure'
  };

  const providerCounts = providerNames.map(provider => ({
    name: provider,
    count: resources.filter(
      resource => resource.provider?.toLowerCase() === provider.toLowerCase()
    ).length
  }));

  const totalProviderResources = providerCounts.reduce(
    (sum, provider) => sum + provider.count,
    0
  );

  const latestAlerts = [...activeAlerts]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);

  const averageCpu = metrics.length
    ? (
        metrics.reduce(
          (sum, item) => sum + (Number(item.metrics?.cpu) || 0),
          0
        ) / metrics.length
      ).toFixed(1)
    : '0.0';

  const averageMemory = metrics.length
    ? (
        metrics.reduce(
          (sum, item) => sum + (Number(item.metrics?.memory) || 0),
          0
        ) / metrics.length
      ).toFixed(1)
    : '0.0';

  const latestActivity = [...auditLogs]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const formatTime = (date) => {
    if (!date) return 'Recently';

    return new Date(date).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const stats = [
    {
      label: 'Total Resources',
      value: totalResources,
      change: 'Registered resources',
      icon: Server,
      color: 'blue'
    },
    {
      label: 'Healthy Resources',
      value: healthyCount,
      change: `${healthPercentage}% of total`,
      icon: CircleCheck,
      color: 'green'
    },
    {
      label: 'Active Alerts',
      value: activeAlerts.length,
      change: 'Require attention',
      icon: AlertTriangle,
      color: 'amber'
    },
    {
      label: 'Open Incidents',
      value: activeIncidents.length,
      change: `${criticalIncidents} critical`,
      icon: XCircle,
      color: 'red'
    }
  ];

  const colors = {
    blue: 'text-blue-400 bg-blue-500/10',
    green: 'text-emerald-400 bg-emerald-500/10',
    amber: 'text-amber-400 bg-amber-500/10',
    red: 'text-red-400 bg-red-500/10'
  };

  const chartBackground = totalResources
    ? `conic-gradient(
        #10b981 0% ${healthyCount / totalResources * 100}%,
        #f59e0b ${healthyCount / totalResources * 100}% ${(healthyCount + warningCount) / totalResources * 100}%,
        #ef4444 ${(healthyCount + warningCount) / totalResources * 100}% 100%
      )`
    : '#1e293b';

  return (
    <div className="p-5 lg:p-8 max-w-[1600px] mx-auto">

      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Infrastructure Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor infrastructure health and operational activity.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadDashboard}
            disabled={loading}
            className="flex items-center justify-center gap-2 border border-slate-700 hover:bg-slate-800 text-slate-300 text-sm px-4 py-2.5 rounded-lg transition disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            onClick={() => setActivePage('Infrastructure')}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition"
          >
            <Plus size={17} />
            Add Resource
          </button>
        </div>
      </div>

      {/* Backend connection status */}
      <div className={`rounded-xl border p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        error
          ? 'border-amber-500/20 bg-amber-500/[0.06]'
          : 'border-emerald-500/20 bg-emerald-500/[0.06]'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
            error ? 'bg-amber-500/10' : 'bg-emerald-500/10'
          }`}>
            <Activity
              size={21}
              className={error ? 'text-amber-400' : 'text-emerald-400'}
            />
          </div>

          <div>
            <p className={`text-sm font-semibold ${
              error ? 'text-amber-300' : 'text-emerald-300'
            }`}>
              {error ? 'Backend connection needs attention' : 'CloudPulse monitoring operational'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {error || 'Connected to MongoDB-backed APIs · Metrics are simulated'}
            </p>
          </div>
        </div>

        <span className="text-xs text-slate-500">
          {loading ? 'Refreshing data...' : 'Live application data'}
        </span>
      </div>

      {/* Loading indicator */}
      {loading && resources.length === 0 && (
        <div className="text-center py-8 text-sm text-slate-400">
          Loading infrastructure data...
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {stats.map(stat => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-800 bg-[#111a2b] p-5 hover:border-slate-700 transition"
            >
              <div className="flex justify-between items-start">
                <p className="text-sm text-slate-400">{stat.label}</p>

                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${colors[stat.color]}`}>
                  <Icon size={19} />
                </div>
              </div>

              <div className="flex items-end justify-between mt-4">
                <p className="text-3xl font-bold text-white">
                  {loading && resources.length === 0 ? '—' : stat.value}
                </p>

                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <ArrowUpRight size={13} />
                  {stat.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Infrastructure health and alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        <section className="xl:col-span-2 rounded-xl border border-slate-800 bg-[#111a2b] p-5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-white">
                Infrastructure Health
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Current resource health distribution
              </p>
            </div>

            <span className="text-xs text-slate-500">
              {totalResources} resources
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8 py-8">
            <div
              className="relative w-36 h-36 rounded-full flex items-center justify-center"
              style={{ background: chartBackground }}
            >
              <div className="w-28 h-28 rounded-full bg-[#111a2b] flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-white">
                  {healthPercentage}%
                </span>
                <span className="text-[10px] text-slate-500">Healthy</span>
              </div>
            </div>

            <div className="space-y-4">
              {[
                ['Healthy', healthyCount, 'bg-emerald-400'],
                ['Warning', warningCount, 'bg-amber-400'],
                ['Critical', criticalCount, 'bg-red-400']
              ].map(([label, value, color]) => (
                <div key={label} className="flex items-center gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
                  <span className="text-sm text-slate-400 w-20">{label}</span>
                  <span className="text-sm font-semibold text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-slate-800 pt-5">
            <div>
              <p className="text-xs text-slate-500">Average CPU</p>
              <p className="text-xl font-semibold text-white mt-1">{averageCpu}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Average Memory</p>
              <p className="text-xl font-semibold text-white mt-1">{averageMemory}%</p>
            </div>
          </div>
        </section>

        {/* Recent alerts */}
        <section className="rounded-xl border border-slate-800 bg-[#111a2b] p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-white">Recent Alerts</h3>
              <p className="text-xs text-slate-500 mt-1">
                Latest active notifications
              </p>
            </div>

            <button
              onClick={() => setActivePage('Alert Intelligence')}
              className="text-xs text-blue-400 hover:text-blue-300"
            >
              View all
            </button>
          </div>

          <div className="space-y-4">
            {latestAlerts.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No active alerts.
              </p>
            ) : (
              latestAlerts.map(alert => (
                <div
                  key={alert._id}
                  className="flex gap-3 border-b border-slate-800 pb-4 last:border-0 last:pb-0"
                >
                  <div className={`mt-1 w-8 h-8 rounded-lg flex items-center justify-center ${
                    alert.severity === 'Critical'
                      ? 'bg-red-500/10 text-red-400'
                      : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    <AlertTriangle size={16} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-200">
                      {alert.message || `${alert.metricName} threshold exceeded`}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      {alert.resourceName || 'Resource'} · {formatTime(alert.createdAt)}
                    </p>
                  </div>

                  <span className={`text-[10px] h-fit px-2 py-1 rounded ${
                    alert.severity === 'Critical'
                      ? 'bg-red-500/10 text-red-400'
                      : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {alert.severity}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Provider distribution */}
      <section className="mt-5 rounded-xl border border-slate-800 bg-[#111a2b] p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-semibold text-white">
              Resource Distribution
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Registered resources across cloud providers
            </p>
          </div>

          <button
            onClick={() => setActivePage('Infrastructure')}
            className="text-xs text-blue-400 hover:text-blue-300"
          >
            Manage resources
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {providerCounts.map(provider => {
            const percentage = totalProviderResources
              ? (provider.count / totalProviderResources) * 100
              : 0;

            return (
              <div
                key={provider.name}
                className="bg-[#0d1423] border border-slate-800 rounded-lg p-4"
              >
                <div className="flex justify-between mb-3">
                  <div>
                    <p className="text-sm font-medium text-white">
                      {provider.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {providerDetails[provider.name]}
                    </p>
                  </div>

                  <span className="text-lg font-semibold text-white">
                    {provider.count}
                  </span>
                </div>

                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${providerColors[provider.name]}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent activity */}
      <section className="mt-5 rounded-xl border border-slate-800 bg-[#111a2b] p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-semibold text-white">Recent Activity</h3>
            <p className="text-xs text-slate-500 mt-1">
              Latest recorded platform events
            </p>
          </div>

          <button
            onClick={() => setActivePage('Audit & Activity')}
            className="text-xs text-blue-400 hover:text-blue-300"
          >
            View audit log
          </button>
        </div>

        {latestActivity.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">
            No activity recorded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {latestActivity.map(log => (
              <div
                key={log._id}
                className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3 last:border-0"
              >
                <div className="min-w-0">
                  <p className="text-sm text-slate-200">
                    {log.description}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {log.action?.replaceAll('_', ' ')} · {log.entityType}
                  </p>
                </div>

                <span className="text-xs text-slate-500 whitespace-nowrap">
                  {formatTime(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState('Command Center');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'Command Center':
        return <Dashboard setActivePage={setActivePage} />;

      case 'Infrastructure':
        return <Infrastructure />;

      case 'Live Monitoring':
        return <LiveMonitoring />;

      case 'Alert Intelligence':
        return <AlertIntelligence />;

      case 'Incidents':
        return <IncidentManagement />;

      case 'Dependency Map':
        return <DependencyMap />;

      case 'Audit & Activity':
        return <AuditActivity />;

      default:
        return (
          <div className="p-8">
            <div className="rounded-xl border border-slate-800 bg-[#111a2b] p-8">
              <h2 className="text-xl font-semibold text-white">
                {activePage}
              </h2>
              <p className="text-sm text-slate-500 mt-2">
                This module will be implemented in the next development phase.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#090e1a] text-slate-200 flex">

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0d1423] border-r border-slate-800/80 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-20 px-6 flex items-center gap-3 border-b border-slate-800/80">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
            <Activity size={23} className="text-white" />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-wide text-white">
              CloudPulse
            </h1>
            <p className="text-[10px] text-slate-500 tracking-[2px] uppercase">
              Infrastructure Intelligence
            </p>
          </div>
        </div>

        <div className="px-4 pt-7">
          <p className="text-[10px] font-semibold text-slate-500 tracking-[2px] uppercase px-3 mb-3">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map(item => {
              const Icon = item.icon;
              const active = activePage === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActivePage(item.name);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-all ${
                    active
                      ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-xl bg-gradient-to-br from-blue-600/15 to-indigo-600/5 border border-blue-500/20 p-4 mb-4">
            <div className="flex items-center gap-2 text-blue-400 mb-2">
              <Cloud size={17} />
              <span className="text-xs font-semibold">Cloud Environment</span>
            </div>

            <p className="text-xs text-slate-400">
              Simulated infrastructure across multiple providers.
            </p>

            <div className="flex gap-2 mt-3">
              {['AWS', 'Azure', 'OCI'].map(provider => (
                <span
                  key={provider}
                  className="text-[10px] bg-slate-800 text-slate-300 rounded px-2 py-1"
                >
                  {provider}
                </span>
              ))}
            </div>
          </div>

          <button className="w-full flex items-center gap-3 px-3 py-3 text-sm text-slate-400 hover:text-white">
            <Settings size={18} />
            Settings
          </button>

          <div className="border-t border-slate-800 mt-2 pt-4 flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center">
              <UserCircle size={22} />
            </div>

            <div>
              <p className="text-sm font-medium text-white">Administrator</p>
              <p className="text-xs text-slate-500">System Operator</p>
            </div>

            <ChevronDown size={16} className="ml-auto text-slate-500" />
          </div>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* Main content */}
      <main className="min-w-0 flex-1">
        <header className="h-20 px-5 lg:px-8 border-b border-slate-800/80 bg-[#0d1423]/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-slate-400"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs text-slate-500">
                Workspace / CloudPulse
              </p>
              <h2 className="text-lg font-semibold text-white">
                {activePage}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 bg-[#151e30] border border-slate-700/70 rounded-lg px-3 py-2">
              <Search size={16} className="text-slate-500" />
              <input
                placeholder="Search resources..."
                className="bg-transparent outline-none text-sm w-40 text-slate-300 placeholder:text-slate-500"
              />
            </div>

            <button
              onClick={() => setActivePage('Alert Intelligence')}
              className="relative p-2 rounded-lg hover:bg-slate-800 text-slate-400"
              aria-label="View alerts"
            >
              <Bell size={19} />
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 border-l border-slate-700 pl-4">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Demo Environment
            </div>
          </div>
        </header>

        {renderPage()}
      </main>
    </div>
  );
}

export default App;
