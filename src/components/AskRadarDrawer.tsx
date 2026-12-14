import React, { useState } from 'react';
import { api } from '../services/api';
import { Sparkles, Send, Bot, Check, ArrowRight, X, Clock, DollarSign } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenClaim: (id: string) => void;
}

const SAMPLE_QUERIES = [
  'Which claims are expiring today?',
  'How much money was lost last week?',
  'Which vendor has the highest lapsed claim value?',
  'Show me claims above ₹10,000 expiring within 24 hours.',
  'What is our current recovery rate?',
  'Show critical claims needing action',
  'Which category has the highest return exposure?',
  'List claims ready to raise',
];

export const AskRadarDrawer: React.FC<Props> = ({ isOpen, onClose, onOpenClaim }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  if (!isOpen) return null;

  const handleSearch = async (text: string) => {
    if (!text.trim()) return;
    setLoading(true);
    setQuery(text);

    try {
      const res = await api.askRadar(text);
      setResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-[#0F172A] border-l border-amber-500/40 shadow-2xl flex flex-col animate-slideIn">
      {/* Header */}
      <div className="p-4 px-6 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Ask ClaimRadar AI</h3>
            <p className="text-xs text-slate-400">Natural language recovery analytics & intelligence</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-6 flex-1 overflow-y-auto space-y-5">
        {/* Sample queries chips */}
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2">
            Suggested Operational Inquiries:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_QUERIES.map((sq, i) => (
              <button
                key={i}
                onClick={() => handleSearch(sq)}
                className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800/80 hover:bg-amber-500/15 hover:text-amber-300 text-slate-300 border border-slate-700/60 transition-colors text-left"
              >
                {sq}
              </button>
            ))}
          </div>
        </div>

        {/* Results Area */}
        {loading ? (
          <div className="p-8 text-center text-slate-400 text-xs flex flex-col items-center gap-3">
            <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            <span>Analyzing return claims database...</span>
          </div>
        ) : result ? (
          <div className="space-y-4">
            {/* Answer Box */}
            <div className="p-4 rounded-xl bg-slate-900/90 border border-amber-500/30 shadow-lg">
              <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-amber-400">
                <Bot className="w-4 h-4" />
                <span>ClaimRadar Intelligence Response</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed font-sans">{result.answer}</p>
            </div>

            {/* Key Metrics extracted */}
            {result.metrics && (
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                {Object.entries(result.metrics).map(([key, val]: [string, any], idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase block">{key}</span>
                    <span className="text-sm font-bold text-amber-300">{val}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Qualifying Claims list if returned */}
            {result.claims && result.claims.length > 0 && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                  Matching Return Claims ({result.claims.length}):
                </span>
                <div className="space-y-2">
                  {result.claims.map((c: any) => (
                    <div
                      key={c.id}
                      onClick={() => {
                        onClose();
                        onOpenClaim(c.id);
                      }}
                      className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 cursor-pointer flex items-center justify-between group"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-amber-400">{c.id}</span>
                          <span className="text-slate-400">{c.vendor_name}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 truncate max-w-[240px] mt-0.5">
                          {c.product_name}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-white block">
                          ₹{c.claimable_amount.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-amber-400 font-semibold group-hover:underline flex items-center gap-1 justify-end">
                          Open <ArrowRight className="w-2.5 h-2.5" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Input Footer */}
      <div className="p-4 bg-slate-900 border-t border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch(query);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask about expiring claims, leakage, vendor recovery..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="p-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold hover:bg-amber-300 disabled:opacity-50 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
