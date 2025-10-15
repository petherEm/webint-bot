<div align="center">
  <img src="./public/webint-dark.png" alt="WebInt Logo" width="200" />

  # WebInt Bot 🤖

  ### A powerful AI-powered chatbot for developers

  Built with Next.js 15, featuring multi-provider AI support (OpenAI & Anthropic), real-time artifact generation, and Python code execution capabilities.

  ![Next.js](https://img.shields.io/badge/Next.js-15.5-black?style=for-the-badge&logo=next.js)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
  ![Vercel](https://img.shields.io/badge/Vercel-Deploy-black?style=for-the-badge&logo=vercel)
</div>

## ✨ Features

### 🎨 Artifacts System
- **Real-time Document Generation**: Create and edit text documents, code snippets, spreadsheets, and images
- **Live Preview**: See changes in real-time as the AI generates content
- **Version Control**: Track and manage different versions of your artifacts

### 🤖 Multi-Provider AI Support
- **OpenAI Models**: GPT-4o, GPT-4o mini, o1, o1-mini, o1-preview, GPT-5 (placeholder)
- **Anthropic Models**: Claude Sonnet 4.5, Claude 3.5 Sonnet, Claude 3.5 Haiku, Claude 3 Opus
- **Smart Model Selection**: Automatically optimizes model selection based on task complexity
- **Cost Tracking**: Built-in token usage and cost monitoring with TokenLens

### 🐍 Python Code Execution
- **In-Browser Execution**: Run Python code directly in the browser using Pyodide
- **Data Science Focus**: Optimized prompts for pandas, numpy, matplotlib, and ML workflows
- **Interactive Results**: See output and visualizations immediately

### 🔐 Authentication & User Management
- **NextAuth v5**: Secure authentication with credentials provider
- **Guest Mode**: Try the app without signing up
- **User Entitlements**: Different access tiers (guest vs regular users)

### 📊 Advanced Features
- **File Attachments**: Upload and analyze images (JPEG, PNG)
- **Chat History**: Persistent chat storage with search and filtering
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Dark Mode**: System-aware theme switching
- **Rate Limiting**: Protect your API costs with configurable limits

## 🚀 Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) with App Router & Turbopack
- **AI SDK**: [Vercel AI SDK](https://sdk.vercel.ai/docs)
- **Database**: PostgreSQL with [Drizzle ORM](https://orm.drizzle.team/)
- **Authentication**: [NextAuth.js v5](https://authjs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/)
- **Code Editor**: [CodeMirror](https://codemirror.net/)
- **Python Runtime**: [Pyodide](https://pyodide.org/)
- **Deployment**: [Vercel](https://vercel.com/)

## 📋 Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (we recommend [Neon](https://neon.tech/))
- OpenAI API key
- Anthropic API key
- Vercel account (for Blob storage - optional)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/webint-bot.git
   cd webint-bot
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Set up environment variables**

   Create a `.env.local` file in the root directory:
   ```bash
   # Database
   POSTGRES_URL=postgresql://user:password@host:5432/database

   # Authentication
   AUTH_SECRET=your-secret-key-here  # Generate with: openssl rand -base64 32

   # AI Providers
   OPENAI_API_KEY=sk-...
   ANTHROPIC_API_KEY=sk-ant-...

   # Optional: Vercel Blob Storage (for file uploads)
   BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
   ```

4. **Initialize the database**
   ```bash
   # Push schema to database
   npm run db:push

   # Or run migrations
   npm run db:migrate

   # (Optional) Open Drizzle Studio to view your data
   npm run db:studio
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔧 Configuration

### Model Access Control

Configure which models are available to different user types in `src/lib/ai/entitlements.ts`:

```typescript
export const entitlementsByUserType = {
  guest: {
    maxMessagesPerDay: 20,
    availableChatModelIds: ["gpt-4o-mini", "claude-3-5-haiku"],
  },
  regular: {
    maxMessagesPerDay: 100,
    availableChatModelIds: [
      "gpt-4o", "gpt-4o-mini", "gpt-5", "gpt-5-codex",
      "claude-sonnet-4-5", "claude-3-5-sonnet", "claude-3-5-haiku", "claude-3-opus",
    ],
  },
};
```

### Custom Prompts

Modify system prompts in `src/lib/ai/prompts.ts` to customize AI behavior:
- `regularPrompt` - General chat behavior
- `codePrompt` - Python code generation guidance
- `artifactsPrompt` - Artifact creation rules

### Database Schema

View and modify the database schema in `src/lib/db/schema.ts`. After changes, run:
```bash
npm run db:generate  # Generate migration files
npm run db:migrate   # Apply migrations
```

## 📁 Project Structure

```
webint-bot/
├── src/
│   ├── app/
│   │   ├── (auth)/          # Authentication pages
│   │   ├── (chat)/          # Chat interface & API routes
│   │   └── layout.tsx       # Root layout
│   ├── components/          # React components
│   │   ├── ui/             # Reusable UI components
│   │   └── ...             # Feature-specific components
│   ├── lib/
│   │   ├── ai/             # AI provider configuration
│   │   ├── db/             # Database schema & queries
│   │   └── ...             # Utilities
│   └── artifacts/          # Artifact type handlers
├── public/                  # Static assets
├── drizzle.config.ts       # Drizzle ORM configuration
└── package.json
```

## 🚢 Deployment

### Deploy to Vercel

1. **Push your code to GitHub**

2. **Import to Vercel**
   ```bash
   npx vercel
   ```

3. **Configure environment variables** in Vercel dashboard:
   - Add all variables from `.env.local`
   - Connect PostgreSQL database (Neon recommended)
   - Set up Blob storage for file uploads

4. **Deploy**
   ```bash
   npx vercel --prod
   ```

### Database Migration on Vercel

After deployment, run migrations:
```bash
npx vercel env pull .env.local  # Pull production env vars
npm run db:push                  # Push schema to production DB
```

## 🧪 Development

### Available Scripts

```bash
npm run dev          # Start development server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:push      # Push schema changes to database
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Drizzle Studio
npm run db:generate  # Generate migration files
```

### Testing Database Connection

```bash
npx tsx test-db.ts
```

## 🎯 Usage Tips

### Working with Code

1. **Paste your existing code** - The AI will modify it while preserving your style
2. **Request specific changes** - "Add error handling" or "Convert to async/await"
3. **Use artifacts** - Code appears in a separate panel for easy copying

### Data Science Workflows

Try these suggested prompts:
- "Write Python code to analyze a CSV dataset with pandas"
- "Create a data visualization using matplotlib and seaborn"
- "Build a simple machine learning model with scikit-learn"
- "Help me clean and preprocess data for analysis"

### Model Selection

- **Fast tasks**: GPT-4o mini, Claude 3.5 Haiku
- **Complex reasoning**: o1, o1-preview
- **Code generation**: GPT-4o, Claude Sonnet 4.5
- **Long documents**: Claude models (extended context)

## 🐛 Troubleshooting

### Build Errors

If you encounter build errors:
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps

# Rebuild
npm run build
```

### Database Issues

```bash
# Reset database (⚠️ destroys all data)
npm run db:push

# Check connection
npx tsx test-db.ts
```

### API Rate Limits

If you hit rate limits, adjust settings in `src/lib/ai/entitlements.ts` or upgrade your API plan.

## 📚 Additional Resources

- [CLAUDE.md](./CLAUDE.md) - Comprehensive development guide
- [ARTIFACTS.md](./ARTIFACTS.md) - Artifact system documentation
- [ideas.md](./ideas.md) - Feature ideas and future enhancements

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with [Next.js AI Chatbot](https://github.com/vercel/ai-chatbot) as inspiration
- Powered by [Vercel AI SDK](https://sdk.vercel.ai/docs)
- UI components from [shadcn/ui](https://ui.shadcn.com/)

## 📧 Support

For issues and questions:
- Open an [issue on GitHub](https://github.com/yourusername/webint-bot/issues)
- Check [CLAUDE.md](./CLAUDE.md) for common setup problems

---

<div align="center">
  <img src="./public/webint-dark.png" alt="WebInt Logo" width="120" />

  ### Built by [WebInt](https://webint.ai) for developers

  **Empowering developers and data scientists with AI-powered tools**
</div>
