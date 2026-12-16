
import {
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';

import axios from 'axios';

import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  ReactFlowProvider,
  useReactFlow
} from '@xyflow/react';

import '@xyflow/react/dist/style.css';

import {
  GitBranch,
  RefreshCw,
  Plus,
  X,
  Server,
  Database,
  Globe,
  Network,
  AlertTriangle,
  Trash2,
  Activity,
  ArrowRight
} from 'lucide-react';

const API = 'http://localhost:5000/api';

const getError = error =>
  error.response?.data?.message || 'Unable to complete the request.';

const getData = response =>
  response.data?.data ?? response.data ?? [];

const getId = value =>
  typeof value === 'object' && value !== null ? value._id : value;

const resourceColors = {
  Healthy: 'border-emerald-500/50',
  Warning: 'border-amber-500/60',
  Critical: 'border-red-500/70',
  Maintenance: 'border-slate-500'
};

// Custom infrastructure node
function ResourceNode({ data }) {
  const Icon =
    data.resourceType === 'Database'
      ? Database
      : data.resourceType === 'Web Server'
        ? Globe
        : Server;

  const statusColor = {
    Healthy: 'bg-emerald-400',
    Warning: 'bg-amber-400',
    Critical: 'bg-red-400',
    Maintenance: 'bg-slate-400'
  };

  return (
    <div
      className={`min-w-[190px] rounded-xl border-2 bg-[#111a2b] shadow-xl ${
        resourceColors[data.status] || 'border-slate-700'
      }`}
    >
      <Handle type="target" position={Position.Top} />

      <div className="p-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <Icon size={19} />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {data.label}
            </p>
            <p className="text-[10px] text-slate-500">
              {data.resourceType}
            </p>
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-slate-700/70 flex items-center justify-between">
          <span className="text-[10px] text-slate-400">
            {data.provider} · {data.environment}
          </span>

          <span className="flex items-center gap-1.5 text-[10px] text-slate-300">
            <span className={`w-2 h-2 rounded-full ${statusColor[data.status] || 'bg-slate-400'}`} />
            {data.status}
          </span>
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

const nodeTypes = {
  resource: ResourceNode
};

// React Flow canvas
function DependencyCanvas({ nodes, edges, onNodeClick }) {
  const { fitView } = useReactFlow();

  useEffect(() => {
    if (nodes.length > 0) {
      const timer = setTimeout(() => {
        fitView({ padding: 0.2 });
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [nodes, edges, fitView]);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodeClick={(_, node) => onNodeClick(node)}
      fitView
      minZoom={0.2}
      maxZoom={1.5}
      proOptions={{ hideAttribution: true }}
      defaultEdgeOptions={{
        type: 'smoothstep',
        animated: true,
        style: {
          stroke: '#64748b',
          strokeWidth: 2
        }
      }}
    >
      <Background color="#334155" gap={22} />
      <Controls />

      <MiniMap
        nodeColor={node => {
          const status = node.data?.status;

          if (status === 'Critical') return '#ef4444';
          if (status === 'Warning') return '#f59e0b';

          return '#10b981';
        }}
        maskColor="rgba(9, 14, 26, 0.7)"
      />
    </ReactFlow>
  );
}

function DependencyMap() {
  // State management
  const [resources, setResources] = useState([]);
  const [dependencies, setDependencies] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [selectedResource, setSelectedResource] = useState(null);
  const [impact, setImpact] = useState(null);
  const [impactLoading, setImpactLoading] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);

  const [sourceResourceId, setSourceResourceId] = useState('');
  const [targetResourceId, setTargetResourceId] = useState('');
  const [dependencyType, setDependencyType] = useState('Application');
  const [description, setDescription] = useState('');

  // Fetch resources and dependencies
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [resourceResponse, dependencyResponse] = await Promise.all([
        axios.get(`${API}/resources`),
        axios.get(`${API}/dependencies`)
      ]);

      const resourceData = getData(resourceResponse);
      const dependencyData = getData(dependencyResponse);

      setResources(Array.isArray(resourceData) ? resourceData : []);
      setDependencies(Array.isArray(dependencyData) ? dependencyData : []);

    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Resource lookup
  const resourceById = useMemo(() => {
    return new Map(
      resources.map(resource => [resource._id, resource])
    );
  }, [resources]);

  // Build graph nodes and edges
  const graph = useMemo(() => {
    const validDependencies = dependencies.filter(dependency => {
      const sourceId = getId(dependency.sourceResourceId);
      const targetId = getId(dependency.targetResourceId);

      return resourceById.has(sourceId) && resourceById.has(targetId);
    });

    const levels = new Map(
      resources.map(resource => [resource._id, 0])
    );

    // Position upstream resources above their dependencies.
    // Limit iterations to prevent an infinite loop if cyclic data exists.
    for (let iteration = 0; iteration < resources.length; iteration++) {
      let changed = false;

      validDependencies.forEach(dependency => {
        const sourceId = getId(dependency.sourceResourceId);
        const targetId = getId(dependency.targetResourceId);

        const nextLevel = (levels.get(targetId) || 0) + 1;

        if ((levels.get(sourceId) || 0) < nextLevel) {
          levels.set(sourceId, nextLevel);
          changed = true;
        }
      });

      if (!changed) break;
    }

    const grouped = new Map();

    resources.forEach(resource => {
      const level = levels.get(resource._id) || 0;

      if (!grouped.has(level)) {
        grouped.set(level, []);
      }

      grouped.get(level).push(resource);
    });

    const nodes = resources.map(resource => {
      const level = levels.get(resource._id) || 0;
      const group = grouped.get(level) || [];

      const index = group.findIndex(
        item => item._id === resource._id
      );

      return {
        id: resource._id,
        type: 'resource',
        position: {
          x: index * 270,
          y: level * 190
        },
        data: {
          label: resource.name,
          resourceType: resource.resourceType,
          provider: resource.provider,
          environment: resource.environment,
          status: resource.status
        }
      };
    });

    const edges = validDependencies.map(dependency => {
      const sourceId = getId(dependency.sourceResourceId);
      const targetId = getId(dependency.targetResourceId);

      return {
        id: dependency._id,
        source: sourceId,
        target: targetId,
        label: dependency.dependencyType,
        type: 'smoothstep',
        animated: true,
        style: {
          stroke: '#64748b',
          strokeWidth: 2
        },
        labelStyle: {
          fill: '#cbd5e1',
          fontSize: 10
        },
        labelBgStyle: {
          fill: '#111a2b'
        },
        labelBgPadding: [5, 3]
      };
    });

    return { nodes, edges };
  }, [resources, dependencies, resourceById]);

  // Impact analysis
  const handleNodeClick = async node => {
    const resource = resourceById.get(node.id);

    if (!resource) return;

    setSelectedResource(resource);
    setImpact(null);
    setImpactLoading(true);
    setError('');

    try {
      const response = await axios.get(
        `${API}/dependencies/impact/${node.id}`
      );

      setImpact(getData(response));

    } catch (err) {
      setError(getError(err));
    } finally {
      setImpactLoading(false);
    }
  };

  // Create dependency
  const createDependency = async event => {
    event.preventDefault();

    if (!sourceResourceId || !targetResourceId) {
      setError('Please select both resources.');
      return;
    }

    if (sourceResourceId === targetResourceId) {
      setError('A resource cannot depend on itself.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      await axios.post(`${API}/dependencies`, {
        sourceResourceId,
        targetResourceId,
        dependencyType,
        description
      });

      setShowAddModal(false);
      setSourceResourceId('');
      setTargetResourceId('');
      setDependencyType('Application');
      setDescription('');

      setSuccess('Dependency created successfully.');

      await fetchData();

    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  // Delete dependency
  const deleteDependency = async dependencyId => {
    if (!window.confirm('Delete this dependency relationship?')) {
      return;
    }

    try {
      setError('');
      setSuccess('');

      await axios.delete(
        `${API}/dependencies/${dependencyId}`
      );

      setSuccess('Dependency deleted successfully.');

      await fetchData();

    } catch (err) {
      setError(getError(err));
    }
  };

  // Summary calculations
  const criticalCount = resources.filter(
    resource => resource.status === 'Critical'
  ).length;

  const warningCount = resources.filter(
    resource => resource.status === 'Warning'
  ).length;

  const resourceName = resource =>
    resource?.name || 'Unknown resource';

  const affectedResources = Array.isArray(impact?.affectedResources)
    ? impact.affectedResources
    : [];

  return (
    <div className="p-5 lg:p-8 max-w-[1700px] mx-auto">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Dependency Map
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Visualize infrastructure relationships and analyze service impact.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 text-sm"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            disabled={resources.length < 2}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm"
          >
            <Plus size={17} />
            Add Dependency
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="mb-5 p-3 rounded-lg border border-red-500/20 bg-red-500/10 text-sm text-red-300 flex justify-between gap-3">
          <span>{error}</span>
          <button onClick={() => setError('')} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-5 p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-sm text-emerald-300 flex justify-between gap-3">
          <span>{success}</span>
          <button onClick={() => setSuccess('')} aria-label="Dismiss success">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: 'Total Resources',
            value: resources.length,
            icon: Server,
            color: 'blue'
          },
          {
            label: 'Dependencies',
            value: dependencies.length,
            icon: GitBranch,
            color: 'purple'
          },
          {
            label: 'Warning Resources',
            value: warningCount,
            icon: Activity,
            color: 'amber'
          },
          {
            label: 'Critical Resources',
            value: criticalCount,
            icon: AlertTriangle,
            color: 'red'
          }
        ].map(item => {
          const Icon = item.icon;

          const colorMap = {
            blue: 'bg-blue-500/10 text-blue-400',
            purple: 'bg-violet-500/10 text-violet-400',
            amber: 'bg-amber-500/10 text-amber-400',
            red: 'bg-red-500/10 text-red-400'
          };

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-800 bg-[#111a2b] p-5"
            >
              <div className="flex justify-between">
                <p className="text-sm text-slate-400">
                  {item.label}
                </p>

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

      {/* Topology */}
      <section className="rounded-xl border border-slate-800 bg-[#111a2b] overflow-hidden mb-6">

        <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-white">
              Infrastructure Topology
            </h3>

            <p className="text-xs text-slate-500 mt-1">
              Select a resource to view its potential impact.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-slate-400">
            {[
              ['bg-emerald-400', 'Healthy'],
              ['bg-amber-400', 'Warning'],
              ['bg-red-400', 'Critical']
            ].map(([color, label]) => (
              <span key={label} className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${color}`} />
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="h-[540px] bg-[#090e1a]">
          {loading ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-500">
              Loading infrastructure topology...
            </div>
          ) : resources.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <Server size={36} className="text-slate-600 mb-3" />

              <p className="text-white font-medium">
                No infrastructure resources
              </p>

              <p className="text-sm text-slate-500 mt-2">
                Add resources before creating dependency relationships.
              </p>
            </div>
          ) : (
            <ReactFlowProvider>
              <DependencyCanvas
                nodes={graph.nodes}
                edges={graph.edges}
                onNodeClick={handleNodeClick}
              />
            </ReactFlowProvider>
          )}
        </div>
      </section>

      {/* Dependency register */}
      <section className="rounded-xl border border-slate-800 bg-[#111a2b] overflow-hidden">

        <div className="p-5 border-b border-slate-800">
          <h3 className="font-semibold text-white">
            Dependency Relationships
          </h3>

          <p className="text-xs text-slate-500 mt-1">
            Source resources depend on their target resources.
          </p>
        </div>

        {dependencies.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No dependency relationships have been created yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-800">
            {dependencies.map(dependency => {
              const source = typeof dependency.sourceResourceId === 'object'
                ? dependency.sourceResourceId
                : resourceById.get(dependency.sourceResourceId);

              const target = typeof dependency.targetResourceId === 'object'
                ? dependency.targetResourceId
                : resourceById.get(dependency.targetResourceId);

              return (
                <div
                  key={dependency._id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                      <Network size={18} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm text-white font-medium">
                          {resourceName(source)}
                        </span>

                        <ArrowRight size={14} className="text-slate-500" />

                        <span className="text-sm text-slate-300">
                          {resourceName(target)}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 mt-1">
                        {dependency.dependencyType}
                        {dependency.description
                          ? ` · ${dependency.description}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteDependency(dependency._id)}
                    className="self-start sm:self-auto p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                    title="Delete dependency"
                    aria-label="Delete dependency"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Impact analysis */}
      {selectedResource && (
        <section className="mt-6 rounded-xl border border-blue-500/20 bg-[#111a2b] p-5">

          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-blue-400 uppercase tracking-wider">
                Impact Analysis
              </p>

              <h3 className="text-lg font-semibold text-white mt-1">
                {selectedResource.name}
              </h3>

              <p className="text-xs text-slate-500 mt-1">
                Potential downstream impact if this resource fails.
              </p>
            </div>

            <button
              onClick={() => {
                setSelectedResource(null);
                setImpact(null);
              }}
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400"
              aria-label="Close impact analysis"
            >
              <X size={18} />
            </button>
          </div>

          {impactLoading ? (
            <p className="text-sm text-slate-500 mt-5">
              Calculating impact...
            </p>
          ) : impact ? (
            <div className="mt-5">

              <div className="rounded-lg bg-[#0d1423] border border-slate-800 p-4 mb-4">
                <p className="text-xs text-slate-500">
                  Potential affected resources
                </p>

                <p className="text-3xl font-bold text-white mt-2">
                  {impact.totalAffected ?? affectedResources.length}
                </p>
              </div>

              {affectedResources.length > 0 ? (
                <div className="space-y-2">
                  {affectedResources.map((item, index) => {
                    const resource = typeof item === 'object'
                      ? item
                      : resourceById.get(item);

                    return (
                      <div
                        key={resource?._id || item || index}
                        className="flex items-center gap-3 bg-[#0d1423] border border-slate-800 rounded-lg p-3"
                      >
                        <AlertTriangle size={16} className="text-amber-400" />

                        <div>
                          <p className="text-sm text-white">
                            {resource?.name || 'Affected resource'}
                          </p>

                          <p className="text-xs text-slate-500">
                            {resource?.resourceType || 'Dependent service'}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-emerald-400">
                  No downstream dependent resources found.
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-500 mt-4">
              Impact information is not available.
            </p>
          )}
        </section>
      )}

      {/* Add dependency modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[70] bg-black/70 flex items-center justify-center p-4">

          <div className="w-full max-w-lg bg-[#111a2b] border border-slate-700 rounded-xl shadow-2xl">

            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Add Dependency
                </h3>

                <p className="text-xs text-slate-500 mt-1">
                  Define which resource depends on another.
                </p>
              </div>

              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white"
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={createDependency} className="p-5 space-y-4">

              <div>
                <label className="block text-xs text-slate-400 mb-2">
                  Source Resource (dependent)
                </label>

                <select
                  required
                  value={sourceResourceId}
                  onChange={e => setSourceResourceId(e.target.value)}
                  className="w-full bg-[#0d1423] border border-slate-700 rounded-lg px-3 py-3 text-sm text-white outline-none"
                >
                  <option value="">Select source resource</option>

                  {resources.map(resource => (
                    <option key={resource._id} value={resource._id}>
                      {resource.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-2">
                  Target Resource (dependency)
                </label>

                <select
                  required
                  value={targetResourceId}
                  onChange={e => setTargetResourceId(e.target.value)}
                  className="w-full bg-[#0d1423] border border-slate-700 rounded-lg px-3 py-3 text-sm text-white outline-none"
                >
                  <option value="">Select target resource</option>

                  {resources.map(resource => (
                    <option key={resource._id} value={resource._id}>
                      {resource.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-2">
                  Dependency Type
                </label>

                <select
                  value={dependencyType}
                  onChange={e => setDependencyType(e.target.value)}
                  className="w-full bg-[#0d1423] border border-slate-700 rounded-lg px-3 py-3 text-sm text-white outline-none"
                >
                  {[
                    'Application',
                    'Database',
                    'Network',
                    'Storage',
                    'Service'
                  ].map(type => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-2">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe this dependency relationship..."
                  className="w-full bg-[#0d1423] border border-slate-700 rounded-lg p-3 text-sm text-white outline-none resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-lg border border-slate-700 text-slate-300 text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || resources.length < 2}
                  className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium"
                >
                  {saving ? 'Creating...' : 'Create Dependency'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DependencyMap;
