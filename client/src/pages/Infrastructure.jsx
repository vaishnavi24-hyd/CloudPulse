
import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  Plus, Search, RefreshCw, Server, Database, Globe,
  Pencil, Trash2, X, AlertCircle
} from 'lucide-react';

const API = 'http://localhost:5000/api/resources';

const initialForm = {
  name: '',
  provider: 'Azure',
  resourceType: 'Database',
  environment: 'Development',
  region: '',
  description: '',
  thresholds: {
    cpu: 90,
    memory: 85,
    disk: 95
  }
};

const statusStyles = {
  Healthy: 'bg-emerald-500/10 text-emerald-400',
  Warning: 'bg-amber-500/10 text-amber-400',
  Critical: 'bg-red-500/10 text-red-400',
  Maintenance: 'bg-blue-500/10 text-blue-400'
};

function Infrastructure() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [provider, setProvider] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const fetchResources = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.get(API);
      setResources(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load resources. Check the backend connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const filteredResources = useMemo(() => {
    return resources.filter(resource => {
      const matchesProvider =
        provider === 'All' || resource.provider === provider;

      const searchText = search.toLowerCase();
      const matchesSearch =
        resource.name?.toLowerCase().includes(searchText) ||
        resource.region?.toLowerCase().includes(searchText) ||
        resource.resourceType?.toLowerCase().includes(searchText);

      return matchesProvider && matchesSearch;
    });
  }, [resources, provider, search]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (resource) => {
    setEditingId(resource._id);
    setForm({
      name: resource.name || '',
      provider: resource.provider || 'Azure',
      resourceType: resource.resourceType || 'Database',
      environment: resource.environment || 'Development',
      region: resource.region || '',
      description: resource.description || '',
      thresholds: {
        cpu: resource.thresholds?.cpu ?? 90,
        memory: resource.thresholds?.memory ?? 85,
        disk: resource.thresholds?.disk ?? 95
      }
    });
    setModalOpen(true);
  };

  const updateField = (field, value) => {
    setForm(previous => ({ ...previous, [field]: value }));
  };

  const updateThreshold = (field, value) => {
    setForm(previous => ({
      ...previous,
      thresholds: {
        ...previous.thresholds,
        [field]: Number(value)
      }
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');

      if (editingId) {
        await axios.put(`${API}/${editingId}`, form);
      } else {
        await axios.post(API, form);
      }

      setModalOpen(false);
      await fetchResources();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save resource.');
    } finally {
      setSaving(false);
    }
  };

  const deleteResource = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resource?')) return;

    try {
      setError('');
      await axios.delete(`${API}/${id}`);
      await fetchResources();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete resource.');
    }
  };

  const resourceIcon = (type) => {
    if (type === 'Database') return Database;
    if (type === 'Web Server') return Globe;
    return Server;
  };

  const inputClass =
    'w-full bg-[#0d1423] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-blue-500';

  return (
    <div className="p-5 lg:p-8 max-w-[1600px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold text-white">Infrastructure Inventory</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage and monitor your cloud infrastructure resources.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-lg text-sm"
        >
          <Plus size={17} /> Add Resource
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 mb-5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 text-sm">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          ['Total Resources', resources.length],
          ['Healthy', resources.filter(r => r.status === 'Healthy').length],
          ['Warning', resources.filter(r => r.status === 'Warning').length],
          ['Critical', resources.filter(r => r.status === 'Critical').length]
        ].map(([label, value]) => (
          <div key={label} className="bg-[#111a2b] border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="text-2xl font-bold text-white mt-2">{value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="flex items-center gap-2 flex-1 bg-[#111a2b] border border-slate-800 rounded-lg px-3">
          <Search size={17} className="text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, region or resource type..."
            className="bg-transparent outline-none py-3 text-sm w-full text-white"
          />
        </div>

        <select
          value={provider}
          onChange={e => setProvider(e.target.value)}
          className="bg-[#111a2b] border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-300"
        >
          <option value="All">All Providers</option>
          <option value="AWS">AWS</option>
          <option value="Azure">Azure</option>
          <option value="OCI">OCI</option>
        </select>

        <button
          onClick={fetchResources}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-slate-800 text-slate-300 hover:bg-slate-800 text-sm"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {/* Resource Table */}
      <div className="bg-[#111a2b] border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex justify-between items-center">
          <div>
            <h3 className="font-semibold text-white">Registered Resources</h3>
            <p className="text-xs text-slate-500 mt-1">
              {filteredResources.length} resources displayed
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading resources...</div>
        ) : filteredResources.length === 0 ? (
          <div className="p-12 text-center">
            <Server size={30} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-300 font-medium">No resources found</p>
            <p className="text-sm text-slate-500 mt-1">Add a resource or change your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[850px]">
              <thead className="bg-[#0d1423] text-xs text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-4">Resource</th>
                  <th className="px-5 py-4">Provider</th>
                  <th className="px-5 py-4">Environment</th>
                  <th className="px-5 py-4">Region</th>
                  <th className="px-5 py-4">Health</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredResources.map(resource => {
                  const Icon = resourceIcon(resource.resourceType);

                  return (
                    <tr key={resource._id} className="hover:bg-slate-800/30">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                            <Icon size={18} />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-white">{resource.name}</p>
                            <p className="text-xs text-slate-500">{resource.resourceType}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-300">{resource.provider}</td>
                      <td className="px-5 py-4 text-sm text-slate-400">{resource.environment}</td>
                      <td className="px-5 py-4 text-sm text-slate-400">{resource.region || '—'}</td>
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full ${statusStyles[resource.status] || statusStyles.Healthy}`}>
                          {resource.status || 'Healthy'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            title="Edit resource"
                            onClick={() => openEditModal(resource)}
                            className="p-2 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-500/10"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            title="Delete resource"
                            onClick={() => deleteResource(resource._id)}
                            className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#111a2b] border border-slate-700 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editingId ? 'Edit Resource' : 'Register New Resource'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">Enter infrastructure configuration details.</p>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-2">Resource Name *</label>
                <input
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={e => updateField('name', e.target.value)}
                  className={inputClass}
                  placeholder="e.g. PROD-DB-01"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-2">Cloud Provider *</label>
                  <select value={form.provider} onChange={e => updateField('provider', e.target.value)} className={inputClass}>
                    <option>AWS</option>
                    <option>Azure</option>
                    <option>OCI</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-2">Resource Type *</label>
                  <select value={form.resourceType} onChange={e => updateField('resourceType', e.target.value)} className={inputClass}>
                    <option>VM</option>
                    <option>Database</option>
                    <option>Web Server</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-2">Environment *</label>
                  <select value={form.environment} onChange={e => updateField('environment', e.target.value)} className={inputClass}>
                    <option>Development</option>
                    <option>Testing</option>
                    <option>Production</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-2">Region</label>
                  <input
                    value={form.region}
                    onChange={e => updateField('region', e.target.value)}
                    className={inputClass}
                    placeholder="e.g. Central India"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-2">Description</label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={form.description}
                  onChange={e => updateField('description', e.target.value)}
                  className={inputClass}
                  placeholder="Describe the purpose of this resource..."
                />
              </div>

              <div>
                <p className="text-sm text-white font-medium mb-3">Alert Thresholds (%)</p>
                <div className="grid grid-cols-3 gap-3">
                  {['cpu', 'memory', 'disk'].map(metric => (
                    <div key={metric}>
                      <label className="text-xs text-slate-400 block mb-2 capitalize">{metric}</label>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        required
                        value={form.thresholds[metric]}
                        onChange={e => updateThreshold(metric, e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  disabled={saving}
                  type="submit"
                  className="px-5 py-2.5 text-sm bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Infrastructure;
