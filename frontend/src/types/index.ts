export interface User {
  id: number;
  username: string;
  groq_api_key?: string;
  openai_api_key?: string;
  gemini_api_key?: string;
}

export interface Document {
  doc_id: string;
  filename: string;
  file_size: number;
  file_type: string;
  chunk_count: number;
  uploaded_at: string;
}

export interface Citation {
  citation_id: number;
  filename: string;
  score: number;
  text_snippet: string;
}

export interface MetricData {
  query: string;
  retrieved_count: number;
  top_similarity_score: number;
  embedding_latency_ms: number;
  retrieval_latency_ms: number;
  generation_latency_ms: number;
  total_latency_ms: number;
  grounding_score: number;
  model_used: string;
}

export interface Message {
  id?: number;
  sender: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  created_at?: string;
}

export interface Conversation {
  conv_id: string;
  title: string;
  updated_at: string;
}