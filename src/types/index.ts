import { Role, AnalysisStatus, ReviewType, RiskLevel, DocumentType } from '@prisma/client'

// Re-export Prisma enums
export { Role, AnalysisStatus, ReviewType, RiskLevel, DocumentType }

// Extended types for API responses
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// GitHub Types
export interface GitHubRepository {
  id: number
  name: string
  full_name: string
  description: string | null
  html_url: string
  clone_url: string
  ssh_url: string
  homepage: string | null
  language: string | null
  default_branch: string
  private: boolean
  fork: boolean
  stargazers_count: number
  forks_count: number
  open_issues_count: number
  size: number
  topics: string[]
  license: { key: string; name: string } | null
  created_at: string
  updated_at: string
  pushed_at: string
}

export interface GitHubPullRequest {
  id: number
  number: number
  title: string
  body: string | null
  state: 'open' | 'closed' | 'merged'
  html_url: string
  user: { login: string; avatar_url: string }
  base: { ref: string; sha: string }
  head: { ref: string; sha: string }
  created_at: string
  updated_at: string
  merged_at: string | null
  additions: number
  deletions: number
  changed_files: number
}

export interface GitHubFile {
  filename: string
  status: 'added' | 'removed' | 'modified' | 'renamed'
  additions: number
  deletions: number
  changes: number
  blob_url: string
  raw_url: string
  patch?: string
}

export interface GitHubCommit {
  sha: string
  commit: {
    message: string
    author: { name: string; email: string; date: string }
  }
  html_url: string
}

export interface GitHubTreeItem {
  path: string
  mode: string
  type: 'blob' | 'tree'
  sha: string
  size?: number
  url: string
}

// AI Types
export interface AIModel {
  id: string
  name: string
  description: string
  contextWindow: number
  pricing: {
    prompt: number
    completion: number
  }
  capabilities: string[]
}

export interface AIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface AICompletionOptions {
  model?: string
  messages: AIMessage[]
  temperature?: number
  maxTokens?: number
  topP?: number
  frequencyPenalty?: number
  presencePenalty?: number
  stream?: boolean
}

export interface AICompletionResponse {
  content: string
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
  model: string
  finishReason: string
}

// Analysis Types
export interface RepositoryHealthScore {
  overall: number
  architecture: number
  readability: number
  maintainability: number
  documentation: number
  security: number
}

export interface CategoryAnalysis {
  score: number
  findings: string[]
  recommendations: string[]
  metrics: Record<string, number>
}

export interface Issue {
  id: string
  type: 'bug' | 'anti-pattern' | 'performance' | 'security' | 'style' | 'documentation'
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info'
  file: string
  line?: number
  column?: number
  message: string
  suggestion?: string
  codeSnippet?: string
  ruleId?: string
}

export interface Suggestion {
  id: string
  type: 'refactor' | 'optimize' | 'modernize' | 'document' | 'test'
  title: string
  description: string
  file: string
  line?: number
  beforeCode?: string
  afterCode?: string
  impact: 'high' | 'medium' | 'low'
  effort: 'high' | 'medium' | 'low'
}

export interface RefactoringOpportunity {
  id: string
  title: string
  description: string
  files: string[]
  currentPattern: string
  suggestedPattern: string
  benefits: string[]
  risks: string[]
  estimatedEffort: 'high' | 'medium' | 'low'
}

export interface RepositoryAnalysis {
  repository: GitHubRepository
  healthScore: RepositoryHealthScore
  architecture: CategoryAnalysis
  readability: CategoryAnalysis
  maintainability: CategoryAnalysis
  documentation: CategoryAnalysis
  security: CategoryAnalysis
  summary: string
  strengths: string[]
  issues: Issue[]
  suggestions: Suggestion[]
  refactoring: RefactoringOpportunity[]
  metrics: {
    totalFiles: number
    totalLines: number
    languages: Record<string, number>
    frameworks: string[]
    dependencies: { name: string; version: string; type: 'prod' | 'dev' }[]
    testCoverage?: number
    cyclomaticComplexity?: number
    duplicateCode?: number
  }
}

// Review Types
export interface PRReviewResult {
  pr: GitHubPullRequest
  executiveSummary: string
  riskLevel: RiskLevel
  changedFiles: ChangedFile[]
  aiFeedback: AIFeedback[]
  suggestedImprovements: Suggestion[]
  strengths: string[]
  issues: Issue[]
}

export interface ChangedFile {
  filename: string
  status: string
  additions: number
  deletions: number
  patch?: string
  analysis?: FileAnalysis
}

export interface FileAnalysis {
  summary: string
  complexity: number
  issues: Issue[]
  suggestions: Suggestion[]
}

export interface AIFeedback {
  file: string
  line?: number
  type: 'comment' | 'suggestion' | 'warning' | 'error'
  message: string
  codeContext?: string
}

// Documentation Types
export interface DocumentationSection {
  title: string
  content: string
  level: number
}

export interface GeneratedDoc {
  type: DocumentType
  title: string
  content: string
  filePath: string
  sections: DocumentationSection[]
}

// Dashboard Types
export interface DashboardStats {
  totalRepositories: number
  totalAnalyses: number
  totalReviews: number
  totalDocuments: number
  totalTokensUsed: number
  analysesThisMonth: number
  reviewsThisMonth: number
  documentsThisMonth: number
  averageHealthScore: number
  repositoriesByLanguage: Record<string, number>
  analysesByStatus: Record<AnalysisStatus, number>
  recentActivity: ActivityItem[]
}

export interface ActivityItem {
  id: string
  type: 'analysis' | 'review' | 'document' | 'repository'
  title: string
  description: string
  repositoryName?: string
  repositoryUrl?: string
  timestamp: Date
  metadata?: Record<string, unknown>
}

export interface UsageStats {
  date: string
  tokensUsed: number
  requestsCount: number
  analysesCount: number
  reviewsCount: number
  docsCount: number
}

// Component Props Types
export interface CardProps {
  children: React.ReactNode
  className?: string
  variant?: 'default' | 'outlined' | 'elevated'
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  loading?: boolean
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface ToastProps {
  title: string
  description?: string
  variant?: 'default' | 'destructive' | 'success' | 'warning'
  duration?: number
}

// Form Types
export interface RepositoryUrlForm {
  url: string
}

export interface PRUrlForm {
  url: string
}

export interface FileReviewForm {
  repositoryUrl: string
  filePath: string
  branch?: string
}

export interface DocGenerationForm {
  repositoryUrl: string
  types: DocumentType[]
  branch?: string
}

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>

export type WithoutTimestamps<T> = Omit<T, 'createdAt' | 'updatedAt'>

// Error Types
export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public details?: unknown
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 'VALIDATION_ERROR', 400, details)
    this.name = 'ValidationError'
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, 'AUTHENTICATION_ERROR', 401)
    this.name = 'AuthenticationError'
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Insufficient permissions') {
    super(message, 'AUTHORIZATION_ERROR', 403)
    this.name = 'AuthorizationError'
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 'NOT_FOUND', 404)
    this.name = 'NotFoundError'
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Too many requests') {
    super(message, 'RATE_LIMIT_EXCEEDED', 429)
    this.name = 'RateLimitError'
  }
}