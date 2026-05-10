export interface User {
  id: number;
  name: string;
  email: string;
  plan: string;
  created_at: string;
}

export interface Project {
  id: number;
  user_id: number;
  title: string;
  document_type: string;
  mode: string;
  word_count_target: number;
  referencing_style: string;
  topic?: string;
  main_argument?: string;
  user_notes?: string;
  target_audience?: string;
  tone_preference?: string;
  deadline?: string;
  status: string;
  outline_json?: any;
  brief_text?: string;
  rubric_text?: string;
  created_at: string;
  updated_at?: string;
}

export interface DraftSection {
  id: number;
  project_id: number;
  title: string;
  section_order: number;
  target_word_count: number;
  content?: string;
  status: string;
  purpose?: string;
  user_notes?: string;
  style_match_score?: number;
  created_at: string;
}

export interface Source {
  id: number;
  title: string;
  author?: string;
  year?: string;
  source_type: string;
  approved_for_citation: boolean;
}

export interface WritingStyleProfile {
  id: number;
  tone?: string;
  sentence_style?: string;
  vocabulary_level?: string;
  formality_level?: string;
  paragraph_style?: string;
  explanation_style?: string;
  argument_style?: string;
  strengths?: string;
  weaknesses?: string;
  banned_phrases?: string[];
  preferred_style_notes?: string;
  sample_paragraph?: string;
  profile_json?: any;
  created_at: string;
}

export interface QualityReport {
  writing_style_match?: number;
  citation_quality?: number;
  rubric_alignment?: number;
  structure_score?: number;
  clarity_score?: number;
  critical_analysis?: string;
  unsupported_claims_count?: number;
  references_used?: number;
  generic_phrases_count?: number;
  recommendations?: string[];
}

export interface AuthenticityReport {
  style_match_score?: number;
  user_input_level?: string;
  generic_phrases_count?: number;
  generic_phrases?: string[];
  personal_argument_strength?: string;
  citation_gaps?: number;
  unsupported_claims?: number;
  recommendations?: string[];
}
