import React from 'react';
import { Vector3DGraph, vectorColors } from '../components/Vector3DGraph';

interface QueryDetailProps {
  log: any;
  onBack: () => void;
}

export const QueryDetailPage: React.FC<QueryDetailProps> = ({ log, onBack }) => {
  if (!log) return null;

  const total = log.total_latency_ms || 1;
  const embed = log.embedding_latency_ms || 0;
  const retrieval = log.retrieval_latency_ms || 0;
  const gen = log.generation_latency_ms || 0;
  const topSim = log.top_similarity || log.top_similarity_score || 0.0;
  const citations = log.citations || [];

  return (
    <div className="flex-1 w-full max-w-4xl flex flex-col min-h-0 space-y-3 overflow-y-auto pr-1">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-4 rounded-2xl shadow-sm flex-shrink-0">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Query Telemetry Analysis</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">Model: {log.model_used}</p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="bg-slate-100 dark:bg-[#20222c] hover:bg-slate-200 dark:hover:bg-[#282a38] border border-slate-300 dark:border-[#2a2c3a] text-slate-800 dark:text-slate-200 text-xs px-4 py-2 rounded-xl font-medium transition flex-shrink-0"
        >
          ← Back to Analytics
        </button>
      </div>

      <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-4 rounded-2xl space-y-2 shadow-sm flex-shrink-0">
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">User Query</span>
        <div className="bg-slate-50 dark:bg-[#121318] p-3 rounded-xl text-xs font-semibold text-slate-900 dark:text-white border border-slate-200 dark:border-[#2a2c3a] break-all word-break-all">
          "{log.query}"
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-shrink-0">
        <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-3 rounded-xl">
          <div className="text-[11px] text-slate-500">Total Latency</div>
          <div className="text-base sm:text-lg font-bold text-indigo-600 dark:text-indigo-400 mt-1">{total} ms</div>
        </div>
        <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-3 rounded-xl">
          <div className="text-[11px] text-slate-500">Top Similarity</div>
          <div className="text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-500 mt-1">{(topSim * 100).toFixed(1)}%</div>
        </div>
        <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-3 rounded-xl">
          <div className="text-[11px] text-slate-500">Grounding Score</div>
          <div className="text-base sm:text-lg font-bold text-purple-600 dark:text-purple-400 mt-1">{((log.grounding_score || 0) * 100).toFixed(1)}%</div>
        </div>
        <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-3 rounded-xl">
          <div className="text-[11px] text-slate-500">Date Timestamp</div>
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-2 truncate">{new Date(log.created_at).toLocaleDateString()}</div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-4 rounded-2xl space-y-2 shadow-sm flex-shrink-0">
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Pipeline Latency Distribution</span>
        <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 font-mono">
          <span>Embeddings: {embed} ms</span>
          <span>Retrieval: {retrieval} ms</span>
          <span>Generation: {gen} ms</span>
        </div>
        <div className="h-2.5 w-full bg-slate-200 dark:bg-[#121318] rounded-full overflow-hidden flex">
          <div style={{ width: `${(embed / total) * 100}%` }} className="bg-emerald-500 h-full"></div>
          <div style={{ width: `${(retrieval / total) * 100}%` }} className="bg-indigo-500 h-full"></div>
          <div style={{ width: `${(gen / total) * 100}%` }} className="bg-purple-500 h-full"></div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-4 rounded-2xl space-y-3 shadow-sm flex-shrink-0">
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">3D Vector Angular Comparison ({citations.length} Sources)</span>
        <Vector3DGraph topSimilarity={topSim} citations={citations} />
      </div>

      {citations.length > 0 && (
        <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-4 rounded-2xl space-y-3 shadow-sm flex-shrink-0">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Retrieved Document Sources ({citations.length})</span>
          <div className="space-y-2">
            {citations.map((c: any, idx: number) => {
              const color = vectorColors[idx % vectorColors.length];
              return (
                <div key={c.citation_id} className="bg-slate-50 dark:bg-[#121318] border border-slate-200 dark:border-[#2a2c3a] p-3 rounded-xl text-xs space-y-1">
                  <div className="flex justify-between font-semibold flex-wrap gap-1">
                    <span style={{ color }} className="truncate max-w-[70%]">Source [{c.citation_id}]: {c.filename}</span>
                    <span style={{ color }} className="font-mono font-bold">{(c.score * 100).toFixed(1)}% Match</span>
                  </div>
                  <div className="text-slate-700 dark:text-slate-300 italic font-mono text-[11px] break-all word-break-all">
                    "{c.text_snippet}"
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};