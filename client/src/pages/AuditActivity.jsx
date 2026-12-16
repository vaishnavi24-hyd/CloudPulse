
import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  Activity,
  Search,
  RefreshCw,
  Clock,
  Server,
  ShieldAlert,
  ClipboardList,
  GitBranch,
  CheckCircle2,
  AlertTriangle,
  Info,
  X,
  ChevronDown,
  Eye
} from 'lucide-react';

const API = 'http://localhost:5000/api';

const getData = response =>
  response.data?.data ?? response.data ?? [];

const getError = error =>
  error.response?.data?.message || 'Unable to load audit activity.';

const actionLabels = {
  RESOURCE_CREATED: 'Resource Created',
  RESOURCE_UPDATED: 'Resource Updated',
  RESOURCE_DELETED: 'Resource Deleted',
  ALERT_GENERATED: 'Alert Generated',
  ALERT_ACKNOWLEDGED: 'Alert Acknowledged',
  INCIDENT_CREATED: 'Incident Created',
  INCIDENT_UPDATED: 'Incident Updated',
  INCIDENT_NOTE_ADDED: 'Incident Note Added',
  INCIDENT_RESOLVED: 'Incident Resolved',
  DEPENDENCY_CREATED: 'Dependency Created',
  DEPENDENCY_DELETED: 'Dependency Deleted',
  RECOVERY_EXECUTED: 'Recovery Executed'
};

const actionColors = {
  RESOURCE_CREATED: 'text-emerald-400 bg-emerald-500/10',
  RESOURCE_UPDATED: 'text-blue-400 bg-blue-500/10',
  RESOURCE_DELETED: 'text-red-400 bg-red-500/10',
  ALERT_GENERATED: 'text-amber-400 bg-amber-500/10',
  ALERT_ACKNOWLEDGED: 'text-blue-400 bg-blue-500/10',
  INCIDENT_CREATED: 'text-orange-400 bg-orange-500/10',
  INCIDENT_UPDATED: 'text-violet-400 bg-violet-500/10',
  INCIDENT_NOTE_ADDED: 'text-cyan-400 bg-cyan-500/10',
  INCIDENT_RESOLVED: 'text-emerald-400 bg-emerald-500/10',
  DEPENDENCY_CREATED: 'text-indigo-400 bg-indigo-500/10',
  DEPENDENCY_DELETED: 'text-red-400 bg-red-500/10',
  RECOVERY_EXECUTED: 'text-emerald-400 bg-emerald-500/10'
};

const severityColors = {
  Info: 'text-blue-400 bg-blue-500/10',
  Warning: 'text-amber-400 bg-amber-500/10',
  Critical: 'text-red-400 bg-red-500/10'
};

const formatDate = value => {
  if (!value) return '—';

  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const getEntityName = entity => {
  if (entity && typeof entity === 'object') {
    return entity.name || entity.title || entity._id || '—';
  }

  return entity || '—';
};

function AuditActivity() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  const [entityFilter, setEntityFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [selectedLog, setSelectedLog] = useState(null);

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get(`${API}/audit`);
      const data = getData(response);

      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (log.description || '').toLowerCase().includes(searchText) ||
        (log.action || '').toLowerCase().includes(searchText) ||
        (log.entityType || '').toLowerCase().includes(searchText) ||
        (log.performedBy || '').toLowerCase().includes(searchText);

      const matchesAction =
        actionFilter === 'All' || log.action === actionFilter;

      const matchesEntity =
        entityFilter === 'All' || log.entityType === entityFilter;

      const matchesSeverity =
        severityFilter === 'All' || log.severity === severityFilter;

      return (
        matchesSearch &&
        matchesAction &&
        matchesEntity &&
        matchesSeverity
      );
    });
  }, [logs, search, actionFilter, entityFilter, severityFilter]);

  const summary = useMemo(() => ({
    total: logs.length,
    resources: logs.filter(log =>
      log.entityType === 'Resource'
    ).length,
    alerts: logs.filter(log =>
      log.entityType === 'Alert'
    ).length,
    incidents: logs.filter(log =>
      log.entityType === 'Incident'
    ).length,
    critical: logs.filter(log =>
      log.severity === 'Critical'
    ).length
  }), [logs]);

  const actionOptions = useMemo(() => {
    return [...new Set(logs.map(log => log.action).filter(Boolean))];
  }, [logs]);

  const getActionIcon = action => {
    if (action?.includes('RESOURCE')) return Server;
    if (action?.includes('ALERT')) return ShieldAlert;
    if (action?.includes('INCIDENT')) return ClipboardList;
    if (action?.includes('DEPENDENCY')) return GitBranch;
    if (action?.includes('RECOVERY')) return CheckCircle2;
    return Activity;
  };

  const resetFilters = () => {
    setSearch('');
    setActionFilter('All');
    setEntityFilter('All');
    setSeverityFilter('All');
  };

  return (
    <div className="p-5 lg:p-8 max-w-[1700px] mx-auto">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Audit & Activity
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track infrastructure operations, security events and incident activity.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 text-sm"
        >
          <RefreshCw size={16} />
          Refresh Activity
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 p-3 rounded-lg border border-red-500/20 bg-red-500/10 text-sm text-red-300 flex justify-between gap-3">
          <span>{error}</span>
          <button onClick={() => setError('')} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: 'Total Events',
            value: summary.total,
            icon: Activity,
            color: 'blue'
          },
          {
            label: 'Resource Events',
            value: summary.resources,
            icon: Server,
            color: 'green'
          },
          {
            label: 'Alert Events',
            value: summary.alerts,
            icon: ShieldAlert,
            color: 'amber'
          },
          {
            label: 'Incident Events',
            value: summary.incidents,
            icon: ClipboardList,
            color: 'purple'
          }
        ].map(item => {
          const Icon = item.icon;

          const colors = {
            blue: 'bg-blue-500/10 text-blue-400',
            green: 'bg-emerald-500/10 text-emerald-400',
            amber: 'bg-amber-500/10 text-amber-400',
            purple: 'bg-violet-500/10 text-violet-400'
          };

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-800 bg-[#111a2b] p-5"
            >
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-400">{item.label}</p>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${colors[item.color]}`}>
                  <Icon size={18} />
                </div>
              </div>

              <p className="text-3xl font-bold text-white mt-4">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Critical event banner */}
      {summary.critical > 0 && (
        <div className="mb-6 p-4 rounded-xl border border-red-500/20 bg-red-500/5 flex items-center gap-3">
          <AlertTriangle className="text-red-400" size={20} />

          <div>
            <p className="text-sm text-red-300 font-medium">
              Critical activity recorded
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {summary.critical} critical audit event(s) are present in the activity history.
            </p>
          </div>
        </div>
      )}

      {/* Filters */}
      <section className="rounded-xl border border-slate-800 bg-[#111a2b] p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-3 text-slate-500"
            />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search activity, description or user..."
              className="w-full bg-[#0d1423] border border-slate-700 rounded-lg pl-9 pr-3 py-2.5 text-sm text-white outline-none"
            />
          </div>

          <select
            value={actionFilter}
            onChange={e => setActionFilter(e.target.value)}
            className="bg-[#0d1423] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white outline-none"
          >
            <option value="All">All actions</option>
            {actionOptions.map(action => (
              <option key={action} value={action}>
                {actionLabels[action] || action}
              </option>
            ))}
          </select>

          <select
            value={entityFilter}
            onChange={e => setEntityFilter(e.target.value)}
            className="bg-[#0d1423] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white outline-none"
          >
            <option value="All">All entities</option>
            <option value="Resource">Resource</option>
            <option value="Alert">Alert</option>
            <option value="Incident">Incident</option>
            <option value="Dependency">Dependency</option>
          </select>

          <select
            value={severityFilter}
            onChange={e => setSeverityFilter(e.target.value)}
            className="bg-[#0d1423] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white outline-none"
          >
            <option value="All">All severities</option>
            <option value="Info">Info</option>
            <option value="Warning">Warning</option>
            <option value="Critical">Critical</option>
          </select>

          <button
            onClick={resetFilters}
            className="px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 text-sm"
          >
            Reset
          </button>
        </div>
      </section>

      {/* Activity timeline */}
      <section className="rounded-xl border border-slate-800 bg-[#111a2b] overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold text-white">
              Activity Timeline
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Showing {filteredLogs.length} of {logs.length} events
            </p>
          </div>

          <span className="text-xs text-slate-500">
            Latest activity first
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 text-sm">
            Loading audit activity...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center">
            <Activity size={36} className="mx-auto text-slate-600 mb-3" />
            <p className="text-white font-medium">
              No audit events found
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Activity will appear here when supported operations are recorded.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {filteredLogs.map(log => {
              const Icon = getActionIcon(log.action);

              return (
                <div
                  key={log._id}
                  className="p-5 flex flex-col sm:flex-row sm:items-start gap-4 hover:bg-slate-800/20"
                >
                  <div className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${actionColors[log.action] || 'bg-slate-700/40 text-slate-300'}`}>
                    <Icon size={19} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-white">
                        {actionLabels[log.action] || log.action}
                      </p>

                      <span className={`text-[10px] px-2 py-1 rounded-full ${severityColors[log.severity] || severityColors.Info}`}>
                        {log.severity || 'Info'}
                      </span>

                      {log.entityType && (
                        <span className="text-[10px] px-2 py-1 rounded-full bg-slate-700/50 text-slate-300">
                          {log.entityType}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-400">
                      {log.description}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Clock size={13} />
                        {formatDate(log.createdAt)}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <Activity size={13} />
                        {log.performedBy || 'System'}
                      </span>

                      <span>
                        Entity: {getEntityName(log.entityId)}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedLog(log)}
                    className="self-start flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs"
                  >
                    <Eye size={14} />
                    Details
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Event details modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-[80] bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-[#111a2b] border border-slate-700 rounded-xl shadow-2xl">

            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <div>
                <p className="text-xs text-blue-400 uppercase tracking-wider">
                  Audit event details
                </p>
                <h3 className="text-lg font-semibold text-white mt-1">
                  {actionLabels[selectedLog.action] || selectedLog.action}
                </h3>
              </div>

              <button
                onClick={() => setSelectedLog(null)}
                className="text-slate-400 hover:text-white"
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs text-slate-500 mb-1">Description</p>
                <p className="text-sm text-slate-200">
                  {selectedLog.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Entity Type</p>
                  <p className="text-sm text-white">
                    {selectedLog.entityType || '—'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500 mb-1">Severity</p>
                  <p className="text-sm text-white">
                    {selectedLog.severity || 'Info'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500 mb-1">Performed By</p>
                  <p className="text-sm text-white">
                    {selectedLog.performedBy || 'System'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500 mb-1">Timestamp</p>
                  <p className="text-sm text-white">
                    {formatDate(selectedLog.createdAt)}
                  </p>
                </div>

                <div className="col-span-2">
                  <p className="text-xs text-slate-500 mb-1">Entity ID</p>
                  <p className="text-sm text-slate-300 break-all">
                    {getEntityName(selectedLog.entityId)}
                  </p>
                </div>

                <div className="col-span-2">
                  <p className="text-xs text-slate-500 mb-1">Resource ID</p>
                  <p className="text-sm text-slate-300 break-all">
                    {getEntityName(selectedLog.resourceId)}
                  </p>
                </div>
              </div>

              {selectedLog.metadata && (
                <div>
                  <p className="text-xs text-slate-500 mb-2">Additional metadata</p>
                  <pre className="text-xs text-slate-300 bg-[#0d1423] border border-slate-800 rounded-lg p-3 overflow-auto max-h-48">
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className="p-5 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AuditActivity;
