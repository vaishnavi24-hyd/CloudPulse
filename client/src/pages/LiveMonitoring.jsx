
import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Activity, RefreshCw, Play, Cpu, Database,
  HardDrive, Wifi, AlertTriangle, CheckCircle2,
  Server
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend
} from 'recharts';

const API = 'http://localhost:5000/api';

const metricConfig = [
  { key: 'cpu', label: 'CPU Usage', icon: Cpu, unit: '%', color: '#60a5fa' },
  { key: 'memory', label: 'Memory Usage', icon: Database, unit: '%', color: '#a78bfa' },
  { key: 'disk', label: 'Disk Usage', icon: HardDrive, unit: '%', color: '#f59e0b' },
  { key: 'availability', label: 'Availability', icon: Wifi, unit: '%', color: '#34d399' }
];

function LiveMonitoring() {
  const [metrics, setMetrics] = useState([]);
  const [resources, setResources] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedResource, setSelectedResource] = useState('');
  const [loading, setLoading] = useState(true);
  const [collecting, setCollecting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      setError('');

      const [metricsResponse, resourcesResponse] = await Promise.all([
        axios.get(`${API}/monitoring/latest`),
        axios.get(`${API}/resources`)
      ]);

      const latest = metricsResponse.data.data || [];
      setMetrics(latest);
      setResources(resourcesResponse.data.data || []);

      if (!selectedResource && latest.length > 0) {
        setSelectedResource(String(latest[0].resourceId));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load monitoring data. Check the backend connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async (resourceId) => {
    if (!resourceId) {
      setHistory([]);
      return;
    }

    try {
      const response = await axios.get(
        `${API}/monitoring/history/${resourceId}?limit=30`
      );
      setHistory(response.data.data || []);
    } catch {
      setHistory([]);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  useEffect(() => {
    fetchHistory(selectedResource);
  }, [selectedResource]);

  const collectMetrics = async (scenario) => {
    try {
      setCollecting(true);
      setError('');
      setMessage('');

      const response = await axios.post(
        `${API}/monitoring/collect?scenario=${scenario}`
      );

      setMessage(
        `${scenario.charAt(0).toUpperCase() + scenario.slice(1)} simulation completed. ${response.data.count ?? response.data.data?.length ?? 0} resources processed.`
      );

      await fetchMetrics();
      if (selectedResource) await fetchHistory(selectedResource);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Metric collection failed. Check your backend and MongoDB connection.'
      );
    } finally {
      setCollecting(false);
    }
  };

  const selected = metrics.find(
    item => String(item.resourceId) === String(selectedResource)
  );

  const selectedResourceInfo = resources.find(
    item => String(item._id) === String(selectedResource)
  );

  const chartData = [...history]
    .reverse()
    .map(item => ({
      time: new Date(item.sampledAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      }),
      CPU: item.cpu,
      Memory: item.memory,
      Disk: item.disk
    }));

  const getStatusColor = (status) => {
    if (status === 'Critical') return 'text-red-400 bg-red-500/10';
    if (status === 'Warning') return 'text-amber-400 bg-amber-500/10';
    return 'text-emerald-400 bg-emerald-500/10';
  };

  return (
    <div className="p-5 lg:p-8 max-w-[1600px] mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold text-white">Live Monitoring</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track infrastructure performance and simulated telemetry.
          </p>
        </div>

        <button
          onClick={fetchMetrics}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 text-sm disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh Metrics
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

      {/* Simulation controls */}
      <section className="bg-[#111a2b] border border-slate-800 rounded-xl p-5 mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Activity size={19} className="text-blue-400" />
          <h3 className="font-semibold text-white">Telemetry Simulation</h3>
        </div>
        <p className="text-xs text-slate-500 mb-5">
          Generate sample readings for all active resources. These are simulated values, not measurements from real cloud infrastructure.
        </p>

        <div className="flex flex-wrap gap-3">
          {[
            { value: 'normal', label: 'Generate Normal', style: 'bg-emerald-600 hover:bg-emerald-500' },
            { value: 'warning', label: 'Simulate Warning', style: 'bg-amber-600 hover:bg-amber-500' },
            { value: 'critical', label: 'Simulate Critical', style: 'bg-red-600 hover:bg-red-500' }
          ].map(button => (
            <button
              key={button.value}
              disabled={collecting}
              onClick={() => collectMetrics(button.value)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm text-white disabled:opacity-50 ${button.style}`}
            >
              <Play size={15} />
              {collecting ? 'Generating...' : button.label}
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <div className="p-12 text-center text-slate-400">
          Loading monitoring data...
        </div>
      ) : metrics.length === 0 ? (
        <div className="bg-[#111a2b] border border-slate-800 rounded-xl p-12 text-center">
          <Server size={32} className="mx-auto text-slate-600 mb-3" />
          <p className="text-white font-medium">No monitoring data available</p>
          <p className="text-sm text-slate-500 mt-2">
            Register an infrastructure resource and generate metrics.
          </p>
        </div>
      ) : (
        <>
          {/* Metric cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            {metricConfig.map(config => {
              const Icon = config.icon;
              const value = selected?.metrics?.[config.key];

              return (
                <div key={config.key} className="bg-[#111a2b] border border-slate-800 rounded-xl p-5">
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-slate-400">{config.label}</p>
                    <Icon size={19} style={{ color: config.color }} />
                  </div>
                  <p className="text-3xl font-bold text-white mt-4">
                    {value != null ? `${Number(value).toFixed(1)}${config.unit}` : '—'}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">
                    {selected?.resourceName || 'Select a resource'}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Resource selector and chart */}
          <section className="bg-[#111a2b] border border-slate-800 rounded-xl p-5 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="font-semibold text-white">Performance History</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Recent CPU, memory and disk readings
                </p>
              </div>

              <select
                value={selectedResource}
                onChange={e => setSelectedResource(e.target.value)}
                className="bg-[#0d1423] border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300"
              >
                {metrics.map(item => (
                  <option key={item.resourceId} value={item.resourceId}>
                    {item.resourceName}
                  </option>
                ))}
              </select>
            </div>

            <div className="h-72">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid stroke="#263247" strokeDasharray="3 3" />
                    <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        background: '#0d1423',
                        border: '1px solid #334155',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="CPU" stroke="#60a5fa" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="Memory" stroke="#a78bfa" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="Disk" stroke="#f59e0b" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-slate-500">
                  No historical readings yet. Generate metrics to populate this chart.
                </div>
              )}
            </div>
          </section>

          {/* Resource health table */}
          <section className="bg-[#111a2b] border border-slate-800 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-800">
              <h3 className="font-semibold text-white">Resource Health Status</h3>
              <p className="text-xs text-slate-500 mt-1">
                Latest readings across active infrastructure
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[750px]">
                <thead className="bg-[#0d1423] text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-4">Resource</th>
                    <th className="px-5 py-4">CPU</th>
                    <th className="px-5 py-4">Memory</th>
                    <th className="px-5 py-4">Disk</th>
                    <th className="px-5 py-4">Availability</th>
                    <th className="px-5 py-4">Health</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800">
                  {metrics.map(item => (
                    <tr key={item.resourceId} className="hover:bg-slate-800/30">
                      <td className="px-5 py-4 text-sm text-white font-medium">
                        {item.resourceName}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-300">
                        {item.metrics?.cpu?.toFixed(1) ?? '—'}%
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-300">
                        {item.metrics?.memory?.toFixed(1) ?? '—'}%
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-300">
                        {item.metrics?.disk?.toFixed(1) ?? '—'}%
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-300">
                        {item.metrics?.availability?.toFixed(2) ?? '—'}%
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${getStatusColor(item.status)}`}>
                          {item.status === 'Healthy' ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                          {item.status || 'Healthy'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default LiveMonitoring;
