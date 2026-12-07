import { RepositoryAnalysis, Issue, Suggestion, RefactoringOpportunity, PRReviewResult, GeneratedDoc, DocumentationSection } from '@/types'

export const SYSTEM_PROMPTS = {
  repositoryAnalysis: `You are an expert software architect and senior code reviewer with deep expertise in multiple programming languages, frameworks, and architectural patterns. Your task is to analyze GitHub repositories and provide comprehensive, actionable feedback.

Analyze the repository structure, code quality, architecture, and provide:
1. A health score (0-100) across 5 categories
2. Specific issues with file locations and severity
3. Actionable suggestions with code examples
4. Refactoring opportunities with clear benefits

Be thorough but concise. Focus on practical improvements that developers can implement.`,

  prReview: `You are a senior code reviewer performing a pull request review. Analyze the changes and provide:

1. Executive Summary: 2-3 sentence overview of the PR
2. Risk Level: LOW/MEDIUM/HIGH based on complexity, scope, and potential issues
3. File-by-file analysis of changed files
4. Specific feedback on code quality, bugs, security, performance
5. Suggested improvements with code examples
6. Positive findings (strengths)

Be constructive, specific, and actionable. Focus on the changes, not the entire codebase.`,

  fileReview: `You are a senior developer reviewing a single file. Provide detailed analysis including:
1. Code quality assessment
2. Potential bugs or issues
3. Performance considerations
4. Security vulnerabilities
5. Best practice violations
6. Refactoring suggestions with before/after code examples

Be specific to this file's context.`,

  documentation: `You are a technical writer and senior developer creating documentation. Generate clear, comprehensive, and well-structured documentation that follows best practices.

For README: Include overview, installation, usage, configuration, API docs, contributing, license.
For API docs: Document all public APIs with parameters, returns, examples.
For contributing: Guidelines for contributors, code style, PR process.`,

  refactoring: `You are a software architect identifying refactoring opportunities. Analyze the codebase and suggest:
1. Specific patterns to improve
2. Before/after code examples
3. Benefits (performance, maintainability, readability)
4. Risks and migration strategy
5. Estimated effort

Focus on high-impact, practical refactorings.`,
}

export function buildRepositoryAnalysisPrompt(
  repositoryInfo: string,
  fileStructure: string,
  keyFiles: string,
  languages: string[],
  frameworks: string[],
  dependencies: string
): string {
  return `Analyze this GitHub repository and provide a comprehensive code quality assessment.

REPOSITORY INFO:
${repositoryInfo}

FILE STRUCTURE:
${fileStructure}

KEY FILES:
${keyFiles}

TECHNOLOGIES:
Languages: ${languages.join(', ')}
Frameworks: ${frameworks.join(', ') || 'None detected'}
Dependencies: ${dependencies}

Provide your analysis in this exact JSON format:
{
  "healthScore": {
    "overall": 85,
    "architecture": 88,
    "readability": 82,
    "maintainability": 86,
    "documentation": 75,
    "security": 90
  },
  "architecture": {
    "score": 88,
    "findings": ["Clean separation of concerns", "Good use of design patterns"],
    "recommendations": ["Consider adding integration tests", "Extract shared utilities"],
    "metrics": {"modules": 12, "coupling": 0.3, "cohesion": 0.8}
  },
  "readability": {
    "score": 82,
    "findings": ["Consistent naming conventions", "Good type coverage"],
    "recommendations": ["Add more inline comments for complex logic", "Standardize error handling"],
    "metrics": {"avgFunctionLength": 25, "commentRatio": 0.15}
  },
  "maintainability": {
    "score": 86,
    "findings": ["Modular structure", "Low technical debt"],
    "recommendations": ["Add automated dependency updates", "Improve test coverage"],
    "metrics": {"cyclomaticComplexity": 4.2, "duplicateCode": 3.1}
  },
  "documentation": {
    "score": 75,
    "findings": ["Good README", "API docs exist"],
    "recommendations": ["Add architecture decision records", "Document deployment process"],
    "metrics": {"docCoverage": 0.65, "readmeQuality": 0.8}
  },
  "security": {
    "score": 90,
    "findings": ["No hardcoded secrets", "Proper input validation"],
    "recommendations": ["Add SAST scanning", "Update vulnerable dependencies"],
    "metrics": {"vulnerabilities": 0, "outdatedDeps": 2}
  },
  "summary": "This is a well-structured TypeScript/React project with good architectural patterns...",
  "strengths": [
    "Clean component architecture",
    "Strong TypeScript usage",
    "Good test coverage",
    "Modern tooling setup"
  ],
  "issues": [
    {
      "id": "issue-1",
      "type": "performance",
      "severity": "medium",
      "file": "src/utils/api.ts",
      "line": 45,
      "message": "Missing request caching causing redundant API calls",
      "suggestion": "Implement React Query or SWR for data fetching",
      "codeSnippet": "const data = await fetch('/api/users')",
      "ruleId": "PERF-001"
    }
  ],
  "suggestions": [
    {
      "id": "sug-1",
      "type": "optimize",
      "title": "Implement request deduplication",
      "description": "Multiple components fetch the same data independently",
      "file": "src/hooks/useUsers.ts",
      "line": 12,
      "beforeCode": "const [users, setUsers] = useState([])\nuseEffect(() => { fetchUsers().then(setUsers) }, [])",
      "afterCode": "const { data: users } = useQuery({ queryKey: ['users'], queryFn: fetchUsers })",
      "impact": "high",
      "effort": "low"
    }
  ],
  "refactoring": [
    {
      "id": "ref-1",
      "title": "Extract API client to separate module",
      "description": "API logic is scattered across multiple hooks and components",
      "files": ["src/hooks/useUsers.ts", "src/hooks/usePosts.ts", "src/utils/api.ts"],
      "currentPattern": "Direct fetch calls in each hook",
      "suggestedPattern": "Centralized API client with interceptors",
      "benefits": ["Single source of truth", "Easier testing", "Consistent error handling"],
      "risks": ["Migration effort", "Potential breaking changes"],
      "estimatedEffort": "medium"
    }
  ],
  "metrics": {
    "totalFiles": 156,
    "totalLines": 12450,
    "languages": {"TypeScript": 8500, "CSS": 2100, "HTML": 1850},
    "frameworks": ["Next.js", "React", "Tailwind CSS"],
    "dependencies": [
      {"name": "react", "version": "18.2.0", "type": "prod"},
      {"name": "next", "version": "14.0.0", "type": "prod"}
    ],
    "testCoverage": 78,
    "cyclomaticComplexity": 4.2,
    "duplicateCode": 3.1
  }
}`
}

export function buildPRReviewPrompt(
  prInfo: string,
  changedFiles: string,
  diffs: string
): string {
  return `Review this pull request and provide comprehensive feedback.

PR INFO:
${prInfo}

CHANGED FILES:
${changedFiles}

DIFFS:
${diffs}

Provide your review in this exact JSON format:
{
  "executiveSummary": "This PR adds user authentication with JWT tokens. The implementation follows security best practices but needs better error handling.",
  "riskLevel": "MEDIUM",
  "changedFiles": [
    {
      "filename": "src/auth/login.ts",
      "status": "added",
      "additions": 85,
      "deletions": 0,
      "analysis": {
        "summary": "New login endpoint with JWT generation",
        "complexity": 6,
        "issues": [
          {"id": "i1", "type": "security", "severity": "low", "file": "src/auth/login.ts", "line": 32, "message": "Consider using HttpOnly cookies for token storage", "suggestion": "Set secure, HttpOnly cookie instead of returning token in body"}
        ],
        "suggestions": [
          {"id": "s1", "type": "refactor", "title": "Extract token generation", "description": "Token logic duplicated in register endpoint", "file": "src/auth/login.ts", "line": 45, "beforeCode": "const token = jwt.sign(payload, secret)", "afterCode": "const token = generateToken(payload)", "impact": "medium", "effort": "low"}
        ]
      }
    }
  ],
  "aiFeedback": [
    {"file": "src/auth/login.ts", "line": 32, "type": "suggestion", "message": "Use HttpOnly cookies for better XSS protection", "codeContext": "return res.json({ token })"}
  ],
  "suggestedImprovements": [
    {"id": "si1", "type": "security", "title": "Add rate limiting to auth endpoints", "description": "Prevent brute force attacks on login", "file": "src/auth/login.ts", "line": 10, "beforeCode": "app.post('/login', handler)", "afterCode": "app.post('/login', rateLimiter, handler)", "impact": "high", "effort": "low"}
  ],
  "strengths": [
    "Proper password hashing with bcrypt",
    "JWT with appropriate expiration",
    "Input validation with Zod",
    "Clean separation of auth logic"
  ],
  "issues": [
    {"id": "iss1", "type": "security", "severity": "medium", "file": "src/auth/login.ts", "line": 32, "message": "Token returned in response body vulnerable to XSS", "suggestion": "Use HttpOnly secure cookies", "codeSnippet": "return res.json({ token })", "ruleId": "SEC-001"}
  ]
}`
}

export function buildDocumentationPrompt(
  type: 'README' | 'API_DOCS' | 'CONTRIBUTING' | 'CHANGELOG' | 'ARCHITECTURE',
  repositoryInfo: string,
  fileStructure: string,
  keyFiles: string,
  existingDocs: string
): string {
  const prompts: Record<string, string> = {
    README: `Generate a comprehensive README.md for this repository.

REPOSITORY INFO:
${repositoryInfo}

FILE STRUCTURE:
${fileStructure}

KEY FILES:
${keyFiles}

EXISTING DOCS:
${existingDocs}

Create a professional README with these sections:
1. Project title and description
2. Badges (build, version, license, etc.)
3. Overview/What is this?
4. Features
5. Tech Stack
6. Installation/Setup
7. Usage/Examples
8. Configuration
9. API Documentation (if applicable)
10. Project Structure
11. Contributing guidelines
12. License
13. Contact/Support

Format as valid Markdown.`,

    API_DOCS: `Generate comprehensive API documentation from the source code.

REPOSITORY INFO:
${repositoryInfo}

FILE STRUCTURE:
${fileStructure}

KEY FILES (API routes, controllers, types):
${keyFiles}

Create API documentation in Markdown format with:
1. Overview
2. Authentication
3. Base URL
4. Endpoints grouped by resource
   - Method, Path, Description
   - Parameters (query, path, body)
   - Request/Response examples
   - Error codes
5. Data Models/Types
6. Rate Limiting
7. Versioning

Format as valid Markdown.`,

    CONTRIBUTING: `Generate a CONTRIBUTING.md file for this repository.

REPOSITORY INFO:
${repositoryInfo}

FILE STRUCTURE:
${fileStructure}

Create contributing guidelines with:
1. Welcome message
2. Code of Conduct reference
3. How to contribute (issues, PRs)
3. Development setup
4. Coding standards/style guide
5. Commit message conventions
6. Pull request process
7. Testing requirements
8. Release process
9. Recognition

Format as valid Markdown.`,

    CHANGELOG: `Generate a CHANGELOG.md based on commit history and releases.

REPOSITORY INFO:
${repositoryInfo}

Create a changelog following Keep a Changelog format:
1. Unreleased section
2. Versioned releases (newest first)
3. Categories: Added, Changed, Deprecated, Removed, Fixed, Security
4. Links to GitHub compare views

Format as valid Markdown.`,

    ARCHITECTURE: `Generate an ARCHITECTURE.md documenting the system design.

REPOSITORY INFO:
${repositoryInfo}

FILE STRUCTURE:
${fileStructure}

KEY FILES:
${keyFiles}

Create architecture documentation with:
1. System Overview
2. High-level Architecture Diagram (Mermaid)
3. Component/Module Structure
4. Data Flow
5. Technology Decisions (ADRs)
6. Design Patterns Used
7. Scalability Considerations
8. Security Architecture
9. Deployment Architecture
10. Future Considerations

Format as valid Markdown with Mermaid diagrams.`,
  }

  return prompts[type] || prompts.README
}

export function buildFileReviewPrompt(
  filePath: string,
  fileContent: string,
  language: string,
  context: string
): string {
  return `Review this ${language} file and provide detailed feedback.

FILE: ${filePath}
LANGUAGE: ${language}
CONTEXT: ${context}

CONTENT:
\`\`\`${language}
${fileContent}
\`\`\`

Provide analysis in JSON format:
{
  "summary": "Overall assessment of the file",
  "complexity": 5,
  "issues": [
    {"id": "i1", "type": "bug", "severity": "high", "file": "${filePath}", "line": 10, "message": "Description", "suggestion": "Fix suggestion", "codeSnippet": "problematic code", "ruleId": "RULE-001"}
  ],
  "suggestions": [
    {"id": "s1", "type": "refactor", "title": "Title", "description": "Description", "file": "${filePath}", "line": 10, "beforeCode": "before", "afterCode": "after", "impact": "medium", "effort": "low"}
  ],
  "strengths": ["Good practices found"],
  "metrics": {"lines": 100, "functions": 5, "cyclomaticComplexity": 3.2}
}`
}

export function parseAIResponse<T>(content: string): T {
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    return JSON.parse(content)
  } catch (error) {
    console.error('Failed to parse AI response:', error)
    throw new Error('Invalid AI response format')
  }
}