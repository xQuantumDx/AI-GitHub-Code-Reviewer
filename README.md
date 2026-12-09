# Quantum Code Reviewer

![Quantum RAG Assistant Dashboard](https://capsule-render.vercel.app/api?type=checkered&height=300&color=gradient&section=header&reversal=false&text=Quantum+RAG+Assistant&textBg=false&fontSize=70&fontAlign=50&fontAlignY=50&rotate=0&strokeWidth=0&descSize=20&descAlign=50&descAlignY=60)

<div align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS 3" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql" alt="PostgreSQL 16" />
  <img src="https://img.shields.io/badge/Prisma-5-2D3748?style=for-the-badge&logo=prisma" alt="Prisma 5" />
  <img src="https://img.shields.io/badge/OpenRouter-AI-FF6B6B?style=for-the-badge" alt="OpenRouter AI" />
</div>

<div align="center">
  <h3>AI-Powered GitHub Code Review Platform</h3>
  <p>Analyze repositories, review pull requests, generate documentation, and improve code quality with AI-powered insights.</p>
</div>

---

## Features

### Repository Analysis
- **Health Scoring** - Overall score (0-100) across Architecture, Readability, Maintainability, Documentation, and Security
- **Deep Code Understanding** - Analyzes project structure, dependencies, frameworks, and patterns
- **Actionable Insights** - Specific issues with file locations, severity levels, and suggestions
- **Refactoring Opportunities** - Identifies patterns to improve with before/after code examples

### Pull Request Reviews
- **Executive Summary** - Concise overview of changes and impact
- **Risk Assessment** - LOW/MEDIUM/HIGH risk levels based on complexity and potential issues
- **File-by-File Analysis** - Detailed review of each changed file
- **AI Feedback** - Line-specific comments, suggestions, and warnings
- **Improvement Suggestions** - Concrete code improvements with impact/effort ratings

### Documentation Generator
- **README.md** - Complete project documentation with installation, usage, API docs
- **API Documentation** - Auto-generated from source code
- **Contributing Guidelines** - Best practices for contributors
- **Changelog** - Version history from commits
- **Architecture Docs** - System design with Mermaid diagrams

### Dashboard & Analytics
- **Real-time Stats** - Repositories, analyses, reviews, documents, tokens used
- **Usage Charts** - 30-day token usage, analyses, reviews, documents
- **Recent Activity** - Timeline of all actions across repositories
- **Repository Management** - Connect/disconnect GitHub repositories

### Developer Experience
- **Dark/Light Mode** - System-aware with manual toggle
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Smooth Animations** - Framer Motion powered transitions
- **Type-Safe** - Full TypeScript with strict mode
- **Modern Stack** - Next.js 15, React 18, Tailwind CSS, shadcn/ui

---

## Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | Next.js 15 (App Router) |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS 3 + shadcn/ui |
| **Database** | PostgreSQL 16 + Prisma 5 ORM |
| **Authentication** | NextAuth.js v5 (GitHub OAuth) |
| **AI/ML** | OpenRouter API (Claude 3.5 Sonnet, GPT-4o, Gemini 1.5) |
| **GitHub API** | Octokit |
| **State Management** | TanStack Query (React Query) |
| **Animations** | Framer Motion |
| **Charts** | Recharts |
| **Forms** | React Hook Form + Zod |
| **Deployment** | Vercel |

---

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 16+
- GitHub OAuth App
- OpenRouter API Key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/quantum-code-reviewer.git
   cd quantum-code-reviewer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Fill in your `.env`:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/quantum_code_reviewer"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
   GITHUB_CLIENT_ID="your-github-oauth-client-id"
   GITHUB_CLIENT_SECRET="your-github-oauth-client-secret"
   OPENROUTER_API_KEY="your-openrouter-api-key"
   ```

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   # or for migrations
   npx prisma migrate dev
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open [http://localhost:3000](http://localhost:3000)**

### GitHub OAuth Setup

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Create a new OAuth App
3. Set Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
4. Copy Client ID and Client Secret to `.env`

### OpenRouter API Key

1. Sign up at [OpenRouter](https://openrouter.ai)
2. Create an API key
3. Add to `.env` as `OPENROUTER_API_KEY`

---

## Project Structure

```
quantum-code-reviewer/
├── prisma/
│   └── schema.prisma           # Database schema
├── public/
│   └── ...                     # Static assets
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/                # API routes
│   │   │   ├── auth/           # NextAuth endpoints
│   │   │   ├── repositories/   # Repository CRUD & analysis
│   │   │   ├── reviews/        # PR reviews
│   │   │   ├── docs/           # Documentation generation
│   │   │   └── dashboard/      # Dashboard statistics
│   │   ├── analyze/            # Repository analysis pages
│   │   ├── reviews/            # PR review pages
│   │   ├── docs/               # Documentation pages
│   │   ├── repositories/       # Repository management
│   │   ├── settings/           # User settings
│   │   ├── login/              # Authentication
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Home (redirects to dashboard)
│   │   └── globals.css         # Global styles
│   ├── components/
│   │   ├── ui/                 # shadcn/ui components
│   │   └── providers.tsx       # Context providers
│   ├── features/
│   │   ├── analyze/            # Repository analysis feature
│   │   ├── reviews/            # PR reviews feature
│   │   ├── docs/               # Documentation feature
│   │   ├── dashboard/          # Dashboard feature
│   │   ├── repositories/       # Repository management
│   │   └── settings/           # Settings feature
│   ├── hooks/
│   │   └── use-toast.ts        # Toast notifications
│   ├── lib/
│   │   ├── auth.ts             # NextAuth configuration
│   │   ├── prisma.ts           # Prisma client
│   │   └── utils.ts            # Utility functions
│   ├── services/
│   │   ├── ai/                 # AI service (OpenRouter)
│   │   ├── github/             # GitHub API service
│   │   ├── analysis/           # Repository analysis service
│   │   ├── reviews/            # PR review service
│   │   └── docs/               # Documentation service
│   └── types/
│       └── index.ts            # TypeScript types
├── .env.example                # Environment template
├── next.config.mjs             # Next.js configuration
├── tailwind.config.ts          # Tailwind configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies
```

---

## Database Schema

### Core Models

- **User** - GitHub OAuth users with access tokens
- **Repository** - Connected GitHub repositories
- **Analysis** - Repository analysis results with health scores
- **PullRequestReview** - PR review results with risk levels
- **GeneratedDocumentation** - AI-generated documentation
- **UsageStat** - Daily usage tracking for billing/limits

### Key Relationships

```
User 1──★ Repository ★──1 Analysis
User 1──★ Repository ★──1 PullRequestReview
User 1──★ Repository ★──1 GeneratedDocumentation
User 1──★ UsageStat
```

---

## API Endpoints

### Repositories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/repositories` | List user's GitHub repositories |
| POST | `/api/repositories` | Connect a repository |
| GET | `/api/repositories/[id]` | Get repository details |
| DELETE | `/api/repositories/[id]` | Disconnect repository |
| POST | `/api/repositories/analyze` | Trigger repository analysis |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/reviews/pr` | Review a pull request |
| POST | `/api/reviews/file` | Review a single file |
| GET | `/api/reviews/history` | Get review history |

### Documentation
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/docs/generate` | Generate documentation |
| GET | `/api/docs/history` | Get generation history |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Get dashboard statistics |

---

## AI Models Supported

| Model | Provider | Context Window | Best For |
|-------|----------|----------------|----------|
| Claude 3.5 Sonnet | Anthropic | 200K | Complex reasoning, code analysis |
| Claude 3 Haiku | Anthropic | 200K | Quick reviews, cost-effective |
| GPT-4o | OpenAI | 128K | Code understanding, documentation |
| GPT-4o Mini | OpenAI | 128K | Quick tasks, cost-effective |
| Gemini 1.5 Pro | Google | 1M | Large repositories, full context |

---

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="..."
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."
OPENROUTER_API_KEY="..."
NEXT_PUBLIC_APP_URL="https://your-domain.com"
```

### Database Migration

```bash
npx prisma migrate deploy
```

---

## Scripts

```bash
npm run dev          # Development server with Turbopack
npm run build        # Production build
npm run start        # Production server
npm run lint         # ESLint
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:migrate   # Run migrations
npm run db:studio    # Open Prisma Studio
```

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- TypeScript strict mode enabled
- ESLint + Prettier configured
- Conventional commits
- Component-driven development

---

## License

MIT License - see [LICENSE](LICENSE) for details.

---

## Acknowledgments

- [Next.js](https://nextjs.org/) - The React Framework
- [shadcn/ui](https://ui.shadcn.com/) - Beautifully designed components
- [OpenRouter](https://openrouter.ai/) - Unified AI API
- [Octokit](https://octokit.github.io/) - GitHub SDK
- [Prisma](https://www.prisma.io/) - Next-generation ORM
- [Framer Motion](https://www.framer.com/motion/) - Animation library
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [Lucide](https://lucide.dev/) - Beautiful icons

---

<div align="center">
  <p>Built with ❤️ for developers who care about code quality</p>
  <p>
    <a href="https://github.com/yourusername/quantum-code-reviewer">⭐ Star this repo</a> •
    <a href="https://github.com/yourusername/quantum-code-reviewer/issues">🐛 Report Bug</a> •
    <a href="https://github.com/yourusername/quantum-code-reviewer/issues">💡 Request Feature</a>
  </p>
</div>
