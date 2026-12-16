
import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Search,
  RefreshCw,
  ClipboardList,
  AlertTriangle,
  Clock,
  CheckCircle2,
  X,
  User,
  MessageSquare,
  ShieldCheck,
  Activity,
  ArrowUpRight
} from 'lucide-react';

const API = 'http://localhost:5000/api';

const severityStyles = {
  Critical: 'bg-red-500/10 text-red-400 border-red-500/20',
  High: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Low: 'bg-blue-500/10 text-blue-400 border-blue-500/20'
};

const statusStyles = {
  Open: 'bg-red-500/10 text-red-400',
  Investigating: 'bg-amber-500/10 text-amber-400',
  'In Progress': 'bg-blue-500/10 text-blue-400',
  Resolved: 'bg-emerald-500/10 text-emerald-400',
  Closed: 'bg-slate-500/10 text-slate-400'
};

const getError = error =>
  error.response?.data?.message || 'Something went wrong. Please try again.';

function IncidentManagement() {
  const [incidents, setIncidents] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');

  const [assignedTo, setAssignedTo] = useState('');
  const [priority, setPriority] = useState('P2');
  const [status, setStatus] = useState('Open');
  const [note, setNote] = useState('');
  const [recoveryAction, setRecoveryAction] = useState('');

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get(`${API}/incidents`, {
        params: {
          ...(statusFilter && { status: statusFilter }),
          ...(severityFilter && { severity: severityFilter })
        }
      });

      const data = response.data.data || [];
      setIncidents(data);

      if (selectedIncident) {
        const updated = data.find(item => item._id === selectedIncident._id);
        if (updated) setSelectedIncident(updated);
      }
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
    // Fetch when filters change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, severityFilter]);

  const openDetails = async incident => {
    try {
      setError('');
      const response = await axios.get(`${API}/incidents/${incident._id}`);
      const data = response.data.data || response.data;

      setSelectedIncident(data);
      setAssignedTo(data.assignedTo || '');
      setPriority(data.priority || 'P2');
      setStatus(data.status || 'Open');
      setNote('');
      setRecoveryAction('');
    } catch (err) {
      setError(getError(err));
    }
  };

  const updateIncident = async () => {
    if (!selectedIncident) return;

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const response = await axios.patch(
        `${API}/incidents/${selectedIncident._id}`,
        { assignedTo, priority, status }
      );

      const updated = response.data.data || response.data;
      setSelectedIncident(updated);
      setSuccess('Incident details updated successfully.');
      await fetchIncidents();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const addNote = async () => {
    if (!note.trim()) {
      setError('Please enter a note before submitting.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      await axios.post(
        `${API}/incidents/${selectedIncident._id}/notes`,
        { note: note.trim() }
      );

      setNote('');
      await openDetails(selectedIncident);
      setSuccess('Investigation note added.');
      await fetchIncidents();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const resolveIncident = async () => {
    if (!recoveryAction.trim()) {
      setError('Enter the recovery action before resolving the incident.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      await axios.patch(
        `${API}/incidents/${selectedIncident._id}/resolve`,
        { recoveryAction: recoveryAction.trim() }
      );

      setRecoveryAction('');
      await openDetails(selectedIncident);
      setSuccess('Incident resolved successfully.');
      await fetchIncidents();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const filteredIncidents = incidents.filter(incident => {
    const query = search.toLowerCase();

    return (
      incident.title?.toLowerCase().includes(query) ||
      incident.description?.toLowerCase().includes(query) ||
      incident.resourceId?.name?.toLowerCase().includes(query) ||
      incident.assignedTo?.toLowerCase().includes(query)
    );
  });

  const counts = {
    total: incidents.length,
    open: incidents.filter(i => i.status === 'Open').length,
    investigating: incidents.filter(i =>
      ['Investigating', 'In Progress'].includes(i.status)
    ).length,
    resolved: incidents.filter(i =>
      ['Resolved', 'Closed'].includes(i.status)
    ).length
  };

  const formatDate = date =>
    date
      ? new Date(date).toLocaleString()
      : 'Not available';

  return (
    <div className="p-5 lg:p-8 max-w-[1600px] mx-auto">

      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Incident Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Investigate, assign, track and resolve infrastructure incidents.
          </p>
        </div>

        <button
          onClick={fetchIncidents}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 text-sm"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="mb-5 p-3 rounded-lg border border-red-500/20 bg-red-500/10 text-sm text-red-300 flex justify-between gap-3">
          {error}
          <button onClick={() => setError('')} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-5 p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-sm text-emerald-300 flex justify-between gap-3">
          {success}
          <button onClick={() => setSuccess('')} aria-label="Dismiss success">
            <X size={16} />
          </button>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
        {[
          {
            label: 'Total Incidents',
            value: counts.total,
            icon: ClipboardList,
            color: 'blue'
          },
          {
            label: 'Open',
            value: counts.open,
            icon: AlertTriangle,
            color: 'red'
          },
          {
            label: 'Under Investigation',
            value: counts.investigating,
            icon: Activity,
            color: 'amber'
          },
          {
            label: 'Resolved / Closed',
            value: counts.resolved,
            icon: CheckCircle2,
            color: 'green'
          }
        ].map(item => {
          const Icon = item.icon;
          const colorMap = {
            blue: 'bg-blue-500/10 text-blue-400',
            red: 'bg-red-500/10 text-red-400',
            amber: 'bg-amber-500/10 text-amber-400',
            green: 'bg-emerald-500/10 text-emerald-400'
          };

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-800 bg-[#111a2b] p-5"
            >
              <div className="flex justify-between">
                <p className="text-sm text-slate-400">{item.label}</p>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${colorMap[item.color]}`}>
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

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-3 mb-5">
        <div className="flex-1 flex items-center gap-2 bg-[#111a2b] border border-slate-800 rounded-lg px-3">
          <Search size={17} className="text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search incidents, resources or assignees..."
            className="w-full py-3 bg-transparent outline-none text-sm text-slate-200 placeholder:text-slate-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="bg-[#111a2b] border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-300 outline-none"
        >
          <option value="">All statuses</option>
          <option value="Open">Open</option>
          <option value="Investigating">Investigating</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>

        <select
          value={severityFilter}
          onChange={e => setSeverityFilter(e.target.value)}
          className="bg-[#111a2b] border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-300 outline-none"
        >
          <option value="">All severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {/* Incident table */}
      <div className="rounded-xl border border-slate-800 bg-[#111a2b] overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex justify-between items-center">
          <div>
            <h3 className="font-semibold text-white">Incident Register</h3>
            <p className="text-xs text-slate-500 mt-1">
              {filteredIncidents.length} incidents displayed
            </p>
          </div>
          <span className="text-xs text-slate-500">
            Live API data
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 text-sm">
            Loading incidents...
          </div>
        ) : filteredIncidents.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList size={32} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-300 font-medium">No incidents found</p>
            <p className="text-xs text-slate-500 mt-1">
              Incidents created from alerts will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[850px]">
              <thead className="bg-[#0d1423] text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Incident</th>
                  <th className="px-5 py-4">Resource</th>
                  <th className="px-5 py-4">Severity</th>
                  <th className="px-5 py-4">Priority</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Assigned To</th>
                  <th className="px-5 py-4">Created</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {filteredIncidents.map(incident => (
                  <tr
                    key={incident._id}
                    className="hover:bg-slate-800/30 transition"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-white">
                        {incident.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        #{incident._id.slice(-7).toUpperCase()}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {incident.resourceId?.name || 'Unknown resource'}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`text-xs border px-2 py-1 rounded ${severityStyles[incident.severity] || severityStyles.Low}`}>
                        {incident.severity}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {incident.priority || 'P2'}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`text-xs px-2 py-1 rounded ${statusStyles[incident.status] || statusStyles.Open}`}>
                        {incident.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-400">
                      {incident.assignedTo || 'Unassigned'}
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-500">
                      {formatDate(incident.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => openDetails(incident)}
                        className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                      >
                        View <ArrowUpRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Incident details drawer */}
      {selectedIncident && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          <button
            aria-label="Close incident details"
            onClick={() => setSelectedIncident(null)}
            className="absolute inset-0 bg-black/70"
          />

          <div className="relative w-full max-w-2xl h-full bg-[#0d1423] border-l border-slate-800 overflow-y-auto shadow-2xl">
            <div className="sticky top-0 z-10 bg-[#0d1423] border-b border-slate-800 p-5 flex justify-between items-center">
              <div>
                <p className="text-xs text-slate-500">Incident details</p>
                <h2 className="text-lg font-semibold text-white mt-1">
                  #{selectedIncident._id.slice(-7).toUpperCase()}
                </h2>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="p-2 hover:bg-slate-800 rounded-lg text-slate-400"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 space-y-6">

              <div>
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className={`text-xs border px-2 py-1 rounded ${severityStyles[selectedIncident.severity] || severityStyles.Low}`}>
                    {selectedIncident.severity}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded ${statusStyles[selectedIncident.status] || statusStyles.Open}`}>
                    {selectedIncident.status}
                  </span>
                  <span className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded">
                    {selectedIncident.priority}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white">
                  {selectedIncident.title}
                </h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                  {selectedIncident.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#111a2b] border border-slate-800 rounded-lg p-4">
                  <p className="text-xs text-slate-500">Affected Resource</p>
                  <p className="text-sm text-white font-medium mt-2">
                    {selectedIncident.resourceId?.name || 'Unknown'}
                  </p>
                </div>
                <div className="bg-[#111a2b] border border-slate-800 rounded-lg p-4">
                  <p className="text-xs text-slate-500">Created At</p>
                  <p className="text-sm text-white font-medium mt-2">
                    {formatDate(selectedIncident.createdAt)}
                  </p>
                </div>
              </div>

              {/* Assignment and status */}
              {selectedIncident.status !== 'Resolved' &&
                selectedIncident.status !== 'Closed' && (
                <section className="bg-[#111a2b] border border-slate-800 rounded-xl p-4 space-y-4">
                  <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                    <User size={16} className="text-blue-400" />
                    Incident Administration
                  </h4>

                  <div>
                    <label className="text-xs text-slate-400 block mb-2">
                      Assigned Engineer
                    </label>
                    <input
                      value={assignedTo}
                      onChange={e => setAssignedTo(e.target.value)}
                      placeholder="Enter engineer name"
                      className="w-full bg-[#0d1423] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-400 block mb-2">
                        Priority
                      </label>
                      <select
                        value={priority}
                        onChange={e => setPriority(e.target.value)}
                        className="w-full bg-[#0d1423] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white outline-none"
                      >
                        <option value="P1">P1 - Critical</option>
                        <option value="P2">P2 - High</option>
                        <option value="P3">P3 - Medium</option>
                        <option value="P4">P4 - Low</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-2">
                        Status
                      </label>
                      <select
                        value={status}
                        onChange={e => setStatus(e.target.value)}
                        className="w-full bg-[#0d1423] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white outline-none"
                      >
                        <option value="Open">Open</option>
                        <option value="Investigating">Investigating</option>
                        <option value="In Progress">In Progress</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={updateIncident}
                    disabled={saving}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg py-2.5 text-sm font-medium"
                  >
                    {saving ? 'Saving...' : 'Save Incident Updates'}
                  </button>
                </section>
              )}

              {/* Notes */}
              <section className="bg-[#111a2b] border border-slate-800 rounded-xl p-4">
                <h4 className="text-sm font-semibold text-white flex items-center gap-2 mb-4">
                  <MessageSquare size={16} className="text-blue-400" />
                  Investigation Notes
                </h4>

                <div className="space-y-3 mb-4">
                  {(selectedIncident.notes || []).length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No investigation notes have been added.
                    </p>
                  ) : (
                    selectedIncident.notes.map((item, index) => (
                      <div
                        key={item._id || index}
                        className="border-l-2 border-blue-500/50 pl-3 py-1"
                      >
                        <p className="text-sm text-slate-300">
                          {item.note}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-1">
                          {item.addedBy || 'System'} · {formatDate(item.createdAt)}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {selectedIncident.status !== 'Resolved' &&
                  selectedIncident.status !== 'Closed' && (
                  <>
                    <textarea
                      value={note}
                      onChange={e => setNote(e.target.value)}
                      rows={3}
                      placeholder="Record investigation findings..."
                      className="w-full bg-[#0d1423] border border-slate-700 rounded-lg p-3 text-sm text-white outline-none focus:border-blue-500 resize-none"
                    />
                    <button
                      onClick={addNote}
                      disabled={saving}
                      className="mt-3 px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 rounded-lg text-sm text-white"
                    >
                      Add Note
                    </button>
                  </>
                )}
              </section>

              {/* Recovery */}
              {selectedIncident.status !== 'Resolved' &&
                selectedIncident.status !== 'Closed' && (
                <section className="bg-emerald-500/[0.05] border border-emerald-500/20 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-emerald-300 flex items-center gap-2 mb-3">
                    <ShieldCheck size={17} />
                    Recovery & Resolution
                  </h4>

                  <p className="text-xs text-slate-400 mb-3">
                    Document the recovery action taken before resolving this incident.
                  </p>

                  <textarea
                    value={recoveryAction}
                    onChange={e => setRecoveryAction(e.target.value)}
                    rows={3}
                    placeholder="Describe the recovery action performed..."
                    className="w-full bg-[#0d1423] border border-slate-700 rounded-lg p-3 text-sm text-white outline-none focus:border-emerald-500 resize-none"
                  />

                  <button
                    onClick={resolveIncident}
                    disabled={saving}
                    className="mt-3 w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg py-2.5 text-sm font-medium flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={16} />
                    {saving ? 'Processing...' : 'Record Recovery & Resolve'}
                  </button>
                </section>
              )}

              {/* Resolved recovery details */}
              {(selectedIncident.status === 'Resolved' ||
                selectedIncident.status === 'Closed') && (
                <section className="bg-emerald-500/[0.05] border border-emerald-500/20 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 size={17} />
                    Incident Resolved
                  </h4>
                  <p className="text-sm text-slate-300 mt-3">
                    {selectedIncident.recoveryAction || 'No recovery action recorded.'}
                  </p>
                  <p className="text-xs text-slate-500 mt-3">
                    Resolved: {formatDate(selectedIncident.resolvedAt)}
                  </p>
                </section>
              )}

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock size={14} />
                Last updated: {formatDate(selectedIncident.updatedAt)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default IncidentManagement;
