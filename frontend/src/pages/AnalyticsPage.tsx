import React, { useEffect, useState } from 'react';
import { fetchApi } from '../api/client';

interface AnalyticsProps {
  userId: number;
  onSelectQueryLog: (log: any) => void;
}

export const AnalyticsPage: React.FC<AnalyticsProps> = ({ userId, onSelectQueryLog }) => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (userId) {
      fetchApi(`/performance/summary/${userId}`)
        .then(setData)
        .catch(console.error);
    }
  }, [userId]);

  const summary = data?.summary || {};
  const logs = data?.recent_logs || [];

  return (
    <div className="flex-1 w-full max-w-4xl flex flex-col space-y-6 overflow-y-auto pr-1">
      <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-6 rounded-2xl space-y-4 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">RAG Analytics and Benchmarking</h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Telemetry metrics tracking retrieval quality, generation latency, and similarity scores over time.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-slate-50 dark:bg-[#121318] border border-slate-200 dark:border-[#2a2c3a] p-3.5 rounded-xl">
            <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">Total Queries</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{summary.total_queries || 0}</div>
          </div>
          <div className="bg-slate-50 dark:bg-[#121318] border border-slate-200 dark:border-[#2a2c3a] p-3.5 rounded-xl">
            <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">Avg Total Latency</div>
            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">{summary.avg_total_latency_ms || 0} ms</div>
          </div>
          <div className="bg-slate-50 dark:bg-[#121318] border border-slate-200 dark:border-[#2a2c3a] p-3.5 rounded-xl">
            <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">Avg Similarity</div>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-500 mt-1">{((summary.avg_similarity_score || 0) * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-slate-50 dark:bg-[#121318] border border-slate-200 dark:border-[#2a2c3a] p-3.5 rounded-xl">
            <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">Avg Grounding</div>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">{((summary.avg_grounding_score || 0) * 100).toFixed(1)}%</div>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-[#121318] border border-slate-200 dark:border-[#2a2c3a] p-4 rounded-xl space-y-2 text-xs">
          <div className="font-semibold text-slate-800 dark:text-slate-300">Pipeline Latency Distribution</div>
          <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-400">
            <span>Embeddings: {summary.avg_embed_latency_ms || 0} ms</span>
            <span>Retrieval: {summary.avg_retrieval_latency_ms || 0} ms</span>
            <span>Generation: {summary.avg_gen_latency_ms || 0} ms</span>
          </div>
          <div className="h-3 w-full bg-slate-200 dark:bg-[#20222c] rounded-full overflow-hidden flex">
            <div style={{ width: `${(summary.avg_embed_latency_ms / (summary.avg_total_latency_ms || 1)) * 100}%` }} className="bg-emerald-500 h-full"></div>
            <div style={{ width: `${(summary.avg_retrieval_latency_ms / (summary.avg_total_latency_ms || 1)) * 100}%` }} className="bg-indigo-500 h-full"></div>
            <div style={{ width: `${(summary.avg_gen_latency_ms / (summary.avg_total_latency_ms || 1)) * 100}%` }} className="bg-purple-500 h-full"></div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#232530] p-6 rounded-2xl space-y-4 shadow-sm flex-1">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">Query History Telemetry (Click to Inspect)</h4>
        <div className="space-y-2">
          {logs.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-500 dark:text-slate-400">No evaluation logs recorded yet</div>
          ) : (
            logs.map((log: any, idx: number) => (
              <div 
                key={idx} 
                onClick={() => onSelectQueryLog(log)}
                className="bg-slate-50 dark:bg-[#20222c] border border-slate-200 dark:border-[#2a2c3a] p-3.5 rounded-xl text-xs space-y-1 cursor-pointer hover:border-indigo-500 transition"
              >
                <div className="flex justify-between font-semibold text-slate-900 dark:text-white">
                  <span className="truncate max-w-[70%]">"{log.query}"</span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-mono">{log.total_latency_ms} ms</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-400">
                  <span>Model: {log.model_used}</span>
                  <span>Similarity: {(log.top_similarity * 100).toFixed(1)}%</span>
                  <span>Grounding: {(log.grounding_score * 100).toFixed(1)}%</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};