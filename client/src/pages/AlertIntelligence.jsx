
import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Bell, RefreshCw, Search, AlertTriangle, CheckCircle2,
  Clock, Plus, X, ExternalLink
} from 'lucide-react';

const API = 'http://localhost:5000/api';

const severityStyles = {
  Critical: 'bg-red-500/10 text-red-400 border-red-500/20',
  Warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20'
};

const statusStyles = {
  Open: 'bg-red-500/10 text-red-400',
  Acknowledged: 'bg-blue-500/10 text-blue-400',
  Resolved: 'bg-emerald-500/10 text-emerald-400'
};

function AlertIntelligence() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('All');
  const [status, setStatus] = useState('All');
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [creatingIncident, setCreatingIncident] = useState(false);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get(`${API}/alerts`);
      setAlerts(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load alerts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const filteredAlerts = alerts.filter(alert => {
    const matchesSeverity =
      severity === 'All' || alert.severity === severity;

    const matchesStatus =
      status === 'All' || alert.status === status;

    const text = search.toLowerCase();

    const matchesSearch =
      alert.resourceName?.toLowerCase().includes(text) ||
      alert.message?.toLowerCase().includes(text) ||
      alert.metricName?.toLowerCase().includes(text);

    return matchesSeverity && matchesStatus && matchesSearch;
  });

  const acknowledgeAlert = async (alert) => {
    try {
      setError('');
      setMessage('');

      await axios.patch(`${API}/alerts/${alert._id}/acknowledge`);

      setMessage(`Alert for ${alert.resourceName} acknowledged.`);
      await fetchAlerts();

      if (selectedAlert?._id === alert._id) {
        setSelectedAlert({
          ...alert,
          status: 'Acknowledged'
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to acknowledge alert.');
    }
  };

  const createIncident = async (alert) => {
    try {
      setCreatingIncident(true);
      setError('');
      setMessage('');

      await axios.post(`${API}/incidents`, {
        title: `${alert.severity} alert: ${alert.resourceName}`,
        description: alert.message,
        resourceId: alert.resourceId,
        alertId: alert._id,
        severity: alert.severity === 'Critical' ? 'Critical' : 'High',
        priority: alert.severity === 'Critical' ? 'P1' : 'P2'
      });

      setMessage('Incident created successfully.');
      setSelectedAlert(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create incident.');
    } finally {
      setCreatingIncident(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleString();
  };

  return (
    <div className="p-5 lg:p-8 max-w-[1600px] mx-auto">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold text-white">Alert Intelligence</h1>
          <p className="text-sm text-slate-500 mt-1">
            Detect, investigate and acknowledge infrastructure alerts.
          </p>
        </div>

        <button
          onClick={fetchAlerts}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 text-sm"
        >
          <RefreshCw size={16} />
          Refresh Alerts
        </button>
      </div>

      {error && (
        <div className="p-3 mb-4 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 text-sm">
          {error}
        </div>
      )}

      {message && (
        <div className="p-3 mb-4 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-sm">
          {message}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          {
            label: 'Total Alerts',
            value: alerts.length,
            icon: Bell,
            color: 'text-blue-400 bg-blue-500/10'
          },
          {
            label: 'Open Alerts',
            value: alerts.filter(a => a.status === 'Open').length,
            icon: AlertTriangle,
            color: 'text-red-400 bg-red-500/10'
          },
          {
            label: 'Acknowledged',
            value: alerts.filter(a => a.status === 'Acknowledged').length,
            icon: CheckCircle2,
            color: 'text-emerald-400 bg-emerald-500/10'
          }
        ].map(card => {
          const Icon = card.icon;

          return (
            <div key={card.label} className="bg-[#111a2b] border border-slate-800 rounded-xl p-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-400">{card.label}</p>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${card.color}`}>
                  <Icon size={18} />
                </div>
              </div>
              <p className="text-3xl font-bold text-white mt-4">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-3 mb-5">
        <div className="flex items-center gap-2 flex-1 bg-[#111a2b] border border-slate-800 rounded-lg px-3">
          <Search size={17} className="text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search alerts or resources..."
            className="bg-transparent outline-none py-3 text-sm w-full text-white"
          />
        </div>

        <select
          value={severity}
          onChange={e => setSeverity(e.target.value)}
          className="bg-[#111a2b] border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-300"
        >
          <option value="All">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="Warning">Warning</option>
        </select>

        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
          className="bg-[#111a2b] border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-300"
        >
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Acknowledged">Acknowledged</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {/* Alerts Table */}
      <section className="bg-[#111a2b] border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-800">
          <h3 className="font-semibold text-white">Detected Alerts</h3>
          <p className="text-xs text-slate-500 mt-1">
            {filteredAlerts.length} alerts displayed
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">
            Loading alerts...
          </div>
        ) : filteredAlerts.length === 0 ? (
          <div className="p-12 text-center">
            <Bell size={30} className="mx-auto text-slate-600 mb-3" />
            <p className="text-white font-medium">No alerts found</p>
            <p className="text-sm text-slate-500 mt-2">
              Generate warning or critical metrics in Live Monitoring to create alerts.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-[#0d1423] text-xs text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-4">Alert</th>
                  <th className="px-5 py-4">Resource</th>
                  <th className="px-5 py-4">Severity</th>
                  <th className="px-5 py-4">Current / Threshold</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Detected</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {filteredAlerts.map(alert => (
                  <tr key={alert._id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-white">
                        {alert.message}
                      </p>
                      <p className="text-xs text-slate-500 mt-1 uppercase">
                        {alert.metricName}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {alert.resourceName}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full border ${severityStyles[alert.severity] || ''}`}>
                        {alert.severity}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {alert.currentValue} / {alert.thresholdValue}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full ${statusStyles[alert.status] || ''}`}>
                        {alert.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-500">
                      {formatDate(alert.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelectedAlert(alert)}
                          title="View details"
                          className="p-2 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-500/10"
                        >
                          <ExternalLink size={16} />
                        </button>

                        {alert.status === 'Open' && (
                          <button
                            onClick={() => acknowledgeAlert(alert)}
                            title="Acknowledge alert"
                            className="p-2 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10"
                          >
                            <CheckCircle2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Alert Details Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 z-[70] bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-[#111a2b] border border-slate-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">Alert Details</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Review and manage this alert.
                </p>
              </div>
              <button
                onClick={() => setSelectedAlert(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-500 mb-1">Description</p>
                <p className="text-sm text-white">{selectedAlert.message}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Resource</p>
                  <p className="text-sm text-white">{selectedAlert.resourceName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Metric</p>
                  <p className="text-sm text-white uppercase">{selectedAlert.metricName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Current Value</p>
                  <p className="text-sm text-white">{selectedAlert.currentValue}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Threshold</p>
                  <p className="text-sm text-white">{selectedAlert.thresholdValue}</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500 mb-1">Detected At</p>
                <p className="text-sm text-white">{formatDate(selectedAlert.createdAt)}</p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 mt-7 pt-5 border-t border-slate-800">
              <button
                onClick={() => setSelectedAlert(null)}
                className="px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 rounded-lg"
              >
                Close
              </button>

              {selectedAlert.status === 'Open' && (
                <button
                  onClick={() => acknowledgeAlert(selectedAlert)}
                  className="px-4 py-2.5 text-sm bg-blue-600 hover:bg-blue-500 text-white rounded-lg"
                >
                  Acknowledge
                </button>
              )}

              <button
                disabled={creatingIncident || selectedAlert.status === 'Resolved'}
                onClick={() => createIncident(selectedAlert)}
                className="flex items-center gap-2 px-4 py-2.5 text-sm bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-lg"
              >
                <Plus size={15} />
                {creatingIncident ? 'Creating...' : 'Create Incident'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AlertIntelligence;
