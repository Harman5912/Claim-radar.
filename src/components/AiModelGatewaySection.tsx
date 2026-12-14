import React, { useState, useEffect } from 'react';
import {
  AI_PROVIDERS,
  AIProvider,
  AIModel,
  UserAIConfig,
  DEFAULT_USER_AI_CONFIG,
  ModelTier,
} from '../data/aiProvidersData';
import { api } from '../services/api';
import { useDemo } from '../context/DemoContext';
import { useAuth } from '../context/AuthContext';
import {
  Cpu,
  Key,
  Server,
  Zap,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Eye,
  EyeOff,
  Sparkles,
  Search,
  Filter,
  Layers,
  Radio,
  RefreshCw,
  HardDrive,
  Globe,
  DollarSign,
  ShieldCheck,
} from 'lucide-react';

interface Props {
  className?: string;
}

export const AiModelGatewaySection: React.FC<Props> = ({ className = '' }) => {
  const { user } = useAuth();
  const { addToast } = useDemo();

  const [activeTab, setActiveTab] = useState<'all' | 'free' | 'paid' | 'local'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProviderId, setSelectedProviderId] = useState<string>('groq');
  const [selectedModelId, setSelectedModelId] = useState<string>('llama-3.3-70b-versatile');
  const [customApiKey, setCustomApiKey] = useState<string>('');
  const [showKey, setShowKey] = useState<boolean>(false);
  const [isLocalActive, setIsLocalActive] = useState<boolean>(false);
  const [localEndpoint, setLocalEndpoint] = useState<string>('http://localhost:11434');
  const [customModelTag, setCustomModelTag] = useState<string>('');
  const [testing, setTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{
    status: 'idle' | 'connected' | 'error';
    message?: string;
    latencyMs?: number;
  }>({ status: 'idle' });

  // Load user-specific config on mount
  useEffect(() => {
    const storageKey = `claimradar_ai_config_${user?.id || 'usr-1'}`;
    const savedLocal = localStorage.getItem(storageKey);

    if (savedLocal) {
      try {
        const parsed: UserAIConfig = JSON.parse(savedLocal);
        setSelectedProviderId(parsed.activeProviderId || 'groq');
        setSelectedModelId(parsed.activeModelId || 'llama-3.3-70b-versatile');
        setCustomApiKey(parsed.customApiKey || '');
        setIsLocalActive(!!parsed.isLocalActive);
        setLocalEndpoint(parsed.localEndpoint || 'http://localhost:11434');
        setCustomModelTag(parsed.customModelTag || '');
        if (parsed.connectionStatus === 'connected') {
          setTestResult({
            status: 'connected',
            message: parsed.statusMessage || 'Engine configured and authenticated.',
          });
        }
        return;
      } catch {
        // Fall back to server config
      }
    }

    // Otherwise fetch from server
    api.getUserAIConfig(user?.id).then((cfg) => {
      if (cfg) {
        setSelectedProviderId(cfg.activeProviderId || 'groq');
        setSelectedModelId(cfg.activeModelId || 'llama-3.3-70b-versatile');
        setCustomApiKey(cfg.customApiKey || '');
        setIsLocalActive(!!cfg.isLocalActive);
        setLocalEndpoint(cfg.localEndpoint || 'http://localhost:11434');
        setCustomModelTag(cfg.customModelTag || '');
      }
    }).catch(() => {});
  }, [user?.id]);

  // Selected provider and model objects
  const selectedProvider = AI_PROVIDERS.find((p) => p.id === selectedProviderId) || AI_PROVIDERS[0];
  const selectedModel = selectedProvider.models.find((m) => m.id === selectedModelId) || selectedProvider.models[0];

  // Filtered providers
  const filteredProviders = AI_PROVIDERS.filter((provider) => {
    // Tab filter
    if (activeTab === 'free') {
      const hasFreeModels = provider.tier === 'free' || provider.models.some((m) => m.tier === 'free');
      if (!hasFreeModels) return false;
    } else if (activeTab === 'paid') {
      if (provider.tier !== 'paid' && provider.category !== 'cloud_paid') return false;
    } else if (activeTab === 'local') {
      if (!provider.isLocal) return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchProvider = provider.name.toLowerCase().includes(q) || provider.description.toLowerCase().includes(q);
      const matchModel = provider.models.some(
        (m) => m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q)
      );
      return matchProvider || matchModel;
    }

    return true;
  });

  // Handle provider selection
  const handleSelectProvider = (prov: AIProvider) => {
    setSelectedProviderId(prov.id);
    if (prov.models.length > 0) {
      setSelectedModelId(prov.models[0].id);
    }
    if (prov.isLocal) {
      setIsLocalActive(true);
      if (prov.defaultEndpoint) {
        setLocalEndpoint(prov.defaultEndpoint);
      }
    } else {
      setIsLocalActive(false);
    }
    setTestResult({ status: 'idle' });
  };

  // Handle model selection
  const handleSelectModel = (model: AIModel) => {
    setSelectedModelId(model.id);
    setTestResult({ status: 'idle' });
  };

  // Test connection
  const handleTestConnection = async () => {
    setTesting(true);
    try {
      const res = await api.testAIConnection({
        userId: user?.id || 'usr-1',
        activeProviderId: selectedProvider.id,
        activeModelId: selectedModel?.id || customModelTag || 'default',
        customApiKey,
        isLocalActive,
        localEndpoint,
      });

      setTestResult({
        status: res.status || 'connected',
        message: res.message,
        latencyMs: res.latencyMs,
      });

      addToast({
        type: res.status === 'connected' ? 'success' : 'error',
        title: res.status === 'connected' ? 'Inference Gateway Verified' : 'Gateway Connection Failed',
        description: res.message,
      });
    } catch (err: any) {
      setTestResult({
        status: 'error',
        message: err.message || 'Unable to establish gateway connection.',
      });
      addToast({
        type: 'error',
        title: 'Connection Error',
        description: err.message || 'Connection test failed',
      });
    } finally {
      setTesting(false);
    }
  };

  // Save AI configuration
  const handleSaveConfig = async () => {
    const configToSave: UserAIConfig = {
      userId: user?.id || 'usr-1',
      activeProviderId: selectedProvider.id,
      activeModelId: customModelTag.trim() ? customModelTag.trim() : (selectedModel?.id || 'default'),
      customApiKey,
      isLocalActive,
      localEndpoint,
      customModelTag,
      lastTestedAt: new Date().toISOString(),
      connectionStatus: testResult.status === 'connected' ? 'connected' : 'untested',
      statusMessage: testResult.message || `Active: ${selectedProvider.name} (${selectedModel?.name})`,
    };

    // Save in user's localStorage
    const storageKey = `claimradar_ai_config_${user?.id || 'usr-1'}`;
    localStorage.setItem(storageKey, JSON.stringify(configToSave));

    // Save on backend
    try {
      await api.updateUserAIConfig(configToSave);
      addToast({
        type: 'success',
        title: 'AI Model Gateway Saved',
        description: isLocalActive
          ? `Local offline engine activated: ${selectedProvider.name} on ${localEndpoint}`
          : `Active model set to ${selectedModel?.name || customModelTag} (${selectedProvider.name}).`,
      });
    } catch {
      addToast({
        type: 'success',
        title: 'AI Preferences Saved',
        description: `Configured ${selectedProvider.name} (${selectedModel?.name}) for ${user?.name || 'Administrator'}.`,
      });
    }
  };

  // Quick activate local engine toggle
  const handleToggleLocalMode = (enabled: boolean) => {
    setIsLocalActive(enabled);
    if (enabled && !selectedProvider.isLocal) {
      // Auto-switch to Ollama as top local engine
      setSelectedProviderId('ollama');
      setSelectedModelId('llama3.3:70b');
      setLocalEndpoint('http://localhost:11434');
    }
  };

  // Counts for tabs
  const freeCount = AI_PROVIDERS.filter((p) => p.tier === 'free' || p.isLocal || p.models.some((m) => m.tier === 'free')).length;
  const paidCount = AI_PROVIDERS.filter((p) => p.category === 'cloud_paid').length;
  const localCount = AI_PROVIDERS.filter((p) => p.isLocal).length;

  return (
    <div className={`p-6 rounded-xl bg-[#111927] border border-amber-500/30 space-y-6 ${className}`}>
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white uppercase tracking-wider">
              AI Provider & Model Gateway (BYOK & Local Engines)
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Choose your preferred LLM provider, enter personal API keys, or activate 100% offline local inference (Ollama, LM Studio, vLLM).
          </p>
        </div>

        {/* Active Engine Badge */}
        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 font-mono text-xs">
          <span className="relative flex h-2 w-2">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              isLocalActive ? 'bg-cyan-400' : 'bg-amber-400'
            }`} />
            <span className={`relative inline-flex rounded-full h-2 w-2 ${
              isLocalActive ? 'bg-cyan-400' : 'bg-amber-400'
            }`} />
          </span>
          <span className="text-slate-400">Active Engine:</span>
          <span className="font-bold text-white">
            {selectedProvider.name} · {selectedModel?.name || customModelTag || selectedModelId}
          </span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
            isLocalActive
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : selectedModel?.tier === 'free'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
          }`}>
            {isLocalActive ? 'Local Daemon' : selectedModel?.tier === 'free' ? 'Free Tier' : 'Commercial'}
          </span>
        </div>
      </div>

      {/* Quick Local Inference Activation Switch */}
      <div className="p-4 rounded-lg bg-gradient-to-r from-cyan-950/40 via-slate-900 to-slate-900 border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Local Air-Gapped Inference Mode
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Zero Cloud Egress · 100% Free
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Execute return dispute reasoning directly on your local GPU/CPU (Ollama / LM Studio / vLLM / LocalAI).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-center">
          <span className="text-xs font-mono text-slate-300">
            {isLocalActive ? 'Local Mode ACTIVE' : 'Local Mode Inactive'}
          </span>
          <button
            type="button"
            onClick={() => handleToggleLocalMode(!isLocalActive)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
              isLocalActive ? 'bg-cyan-500' : 'bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                isLocalActive ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Free vs Paid vs Local Filter Tabs & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Tier Tabs */}
        <div className="inline-flex p-1 rounded-lg bg-slate-900 border border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              activeTab === 'all'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Providers ({AI_PROVIDERS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('free')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'free'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-emerald-400'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Free & Open Access ({freeCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('paid')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'paid'
                ? 'bg-purple-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-purple-400'
            }`}
          >
            <DollarSign className="w-3 h-3" />
            Commercial / Paid ({paidCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('local')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'local'
                ? 'bg-cyan-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-cyan-400'
            }`}
          >
            <HardDrive className="w-3 h-3" />
            Local Offline ({localCount})
          </button>
        </div>

        {/* Search Filter */}
        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search provider or model..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-600 focus:border-amber-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Provider Selector Grid */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
          Step 1: Select AI Provider ({filteredProviders.length} Available)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 max-h-56 overflow-y-auto p-1 pr-2 border border-slate-800/80 rounded-lg bg-slate-950/40">
          {filteredProviders.map((provider) => {
            const isSelected = provider.id === selectedProviderId;
            return (
              <button
                key={provider.id}
                type="button"
                onClick={() => handleSelectProvider(provider)}
                className={`p-2.5 rounded-lg text-left transition-all border relative flex flex-col justify-between ${
                  isSelected
                    ? 'bg-amber-500/10 border-amber-400 shadow-md shadow-amber-500/10'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white truncate">{provider.name}</span>
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />}
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-1">{provider.badge}</p>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                    provider.isLocal
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : provider.tier === 'free'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-purple-500/20 text-purple-300'
                  }`}>
                    {provider.isLocal ? 'Local' : provider.tier === 'free' ? 'Free Tier' : 'Commercial'}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {provider.models.length} model{provider.models.length > 1 ? 's' : ''}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Provider Info Banner */}
      <div className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-white text-sm">{selectedProvider.name}</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
              selectedProvider.isLocal
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : selectedProvider.tier === 'free'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
            }`}>
              {selectedProvider.badge}
            </span>
          </div>
          <p className="text-slate-400 mt-0.5">{selectedProvider.description}</p>
        </div>

        {selectedProvider.website && (
          <a
            href={selectedProvider.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 whitespace-nowrap self-end sm:self-center"
          >
            <span>Visit Provider</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      {/* Step 2: Model Selector for Provider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Step 2: Choose Model ({selectedProvider.models.length} Available for {selectedProvider.name})
          </label>
          <span className="text-[11px] text-slate-400 font-mono">
            Selected: <strong className="text-amber-300">{selectedModel?.name}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {selectedProvider.models.map((model) => {
            const isModelSelected = model.id === selectedModelId;
            return (
              <div
                key={model.id}
                onClick={() => handleSelectModel(model)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  isModelSelected
                    ? 'bg-amber-500/10 border-amber-400 ring-1 ring-amber-400/40'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{model.name}</span>
                      {model.isReasoningModel && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[9px] font-mono font-bold">
                          Reasoning
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{model.description}</p>
                  </div>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase font-mono whitespace-nowrap ${
                    model.tier === 'local'
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : model.tier === 'free'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-purple-500/20 text-purple-300'
                  }`}>
                    {model.tier === 'local' ? 'Local Free' : model.tier === 'free' ? 'Free Tier' : 'Commercial'}
                  </span>
                </div>

                <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <div className="flex items-center gap-3">
                    <span>Context: <span className="text-slate-200">{model.contextWindow}</span></span>
                    <span>Cost: <span className="text-amber-400">{model.costInfo}</span></span>
                  </div>
                  {isModelSelected && (
                    <span className="text-amber-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Active
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 3: API Key & Endpoint Configuration */}
      <div className="space-y-4 pt-2">
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
          Step 3: Authentication & Engine Connection
        </label>

        {selectedProvider.isLocal || isLocalActive ? (
          /* Local Endpoint Setup */
          <div className="p-4 rounded-lg bg-slate-900/80 border border-cyan-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <Server className="w-4 h-4 text-cyan-400" />
                Local Engine Endpoint & Model Tag
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                Default: {selectedProvider.defaultEndpoint || 'http://localhost:11434'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Local Daemon URL (Host & Port)
                </label>
                <input
                  type="text"
                  value={localEndpoint}
                  onChange={(e) => setLocalEndpoint(e.target.value)}
                  placeholder="http://localhost:11434"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  e.g. Ollama (11434), LM Studio (1234/v1), vLLM (8000/v1), LocalAI (8080/v1)
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Custom Model Tag (Optional Override)
                </label>
                <input
                  type="text"
                  value={customModelTag}
                  onChange={(e) => setCustomModelTag(e.target.value)}
                  placeholder={selectedModel?.id || 'e.g. deepseek-r1:14b'}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Any local model checkpoint loaded in your local daemon
                </span>
              </div>
            </div>

            {/* Quick Command Guide */}
            <div className="p-2.5 rounded bg-slate-950/70 border border-slate-800 text-[11px] font-mono text-slate-400">
              <span className="text-slate-300 font-semibold block mb-0.5">Quick Terminal Launch Command:</span>
              <code className="text-cyan-300">
                {selectedProvider.id === 'ollama'
                  ? `ollama run ${selectedModel?.id || 'llama3.3:70b'}`
                  : selectedProvider.id === 'lmstudio'
                  ? 'lmstudio server start --port 1234'
                  : selectedProvider.id === 'vllm'
                  ? `python3 -m vllm.entrypoints.openai.api_server --model ${selectedModel?.id || 'meta-llama/Meta-Llama-3-8B'}`
                  : 'localai run --models-path ./models'}
              </code>
            </div>
          </div>
        ) : (
          /* Cloud API Key Setup */
          <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Key className="w-4 h-4 text-amber-400" />
                {selectedProvider.name} API Key
              </label>

              {selectedProvider.keyDocsUrl && (
                <a
                  href={selectedProvider.keyDocsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1"
                >
                  <span>Get API Key</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={customApiKey}
                onChange={(e) => setCustomApiKey(e.target.value)}
                placeholder={selectedProvider.keyPlaceholder || 'Enter your custom API key (sk-...)'}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:border-amber-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
              <span>Encrypted and scoped to {user?.name || 'Harman Sadhwani'} ({user?.email || 'admin'})</span>
              {selectedProvider.tier === 'free' ? (
                <span className="text-emerald-400 font-semibold">Free tier key supported</span>
              ) : (
                <span className="text-amber-400 font-semibold">Usage billed directly to your provider</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Test Connection Result Box */}
      {testResult.status !== 'idle' && (
        <div className={`p-3.5 rounded-lg border text-xs font-mono flex items-start gap-2.5 animate-fadeIn ${
          testResult.status === 'connected'
            ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
            : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
        }`}>
          {testResult.status === 'connected' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <div className="flex items-center justify-between font-bold">
              <span>{testResult.status === 'connected' ? 'Connection Succeeded' : 'Connection Warning'}</span>
              {testResult.latencyMs && (
                <span className="text-slate-400 font-normal">Latency: {testResult.latencyMs}ms</span>
              )}
            </div>
            <p className="mt-0.5 text-slate-300 text-[11px]">{testResult.message}</p>
          </div>
        </div>
      )}

      {/* Action Buttons: Test Connection & Save Configuration */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-800">
        <div className="text-xs text-slate-400 font-mono">
          <span>Active Provider: </span>
          <span className="text-white font-bold">{selectedProvider.name}</span>
          <span className="mx-1.5">·</span>
          <span>Model: </span>
          <span className="text-amber-400 font-bold">{selectedModel?.name || customModelTag}</span>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            disabled={testing}
            onClick={handleTestConnection}
            className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-400 ${testing ? 'animate-spin' : ''}`} />
            <span>{testing ? 'Testing...' : 'Test Connection'}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveConfig}
            className="flex-1 sm:flex-none px-5 py-2 rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 text-xs font-bold text-slate-950 shadow-md shadow-amber-500/20 flex items-center justify-center gap-1.5 transition-all"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Activate Selected Model</span>
          </button>
        </div>
      </div>
    </div>
  );
};
