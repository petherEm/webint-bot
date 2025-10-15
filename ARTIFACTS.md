# Artifacts System

## Overview

The **artifacts** folder defines the four types of interactive, AI-generated content that your chat app can create and manage. Think of artifacts as special "workspaces" that appear in a full-screen overlay when the AI creates documents, code, images, or spreadsheets.

---

## Structure: Client + Server Pattern

Each artifact type has two files:
- **`client.tsx`** - Frontend rendering, UI actions, streaming handlers
- **`server.ts`** - Backend AI generation logic

Plus a shared **`actions.ts`** for server actions (like fetching suggestions).

---

## The Four Artifact Types

### 1. Text Artifact (`text/`)

**Purpose:** Rich text documents (essays, emails, drafts)

**Client (`client.tsx`):**
- Renders a rich text editor with suggestion support
- Streams in text word-by-word (`data-textDelta`)
- Auto-shows artifact when content reaches 400-450 chars
- **Actions:** View changes, navigate versions, copy
- **Toolbar:** "Add final polish" and "Request suggestions" buttons

**Server (`server.ts`):**
- Uses `streamText` to generate markdown content
- System prompt: "Write about the given topic. Markdown supported."
- Supports updates with OpenAI prediction (content diffing optimization)

---

### 2. Code Artifact (`code/`)

**Purpose:** Code generation with **live Python execution**

**Client (`client.tsx`):**
- Code editor with syntax highlighting
- **Pyodide integration** - runs Python in the browser!
- Console output display for execution results
- Special handlers for matplotlib plots (converts to base64 images)
- **Actions:** Run code, navigate versions, copy
- **Toolbar:** "Add comments" and "Add logs"

**Server (`server.ts`):**
- Uses `streamObject` with Zod schema validation
- Returns structured `{ code: string }` object
- Uses specialized code generation prompt

**Key Feature:** The "Run" button loads Pyodide (Python WASM runtime) and executes code in-browser, showing output/errors in a console panel.

**Output Handlers:**
- **Matplotlib**: Captures plots and converts to base64 PNG images
- **Basic**: Standard stdout/stderr capture
- Auto-detects required handlers by scanning code for imports

---

### 3. Image Artifact (`image/`)

**Purpose:** AI-generated images

**Client (`client.tsx`):**
- Displays generated images
- Stores content as base64 PNG strings
- Shows artifact immediately when stream starts (`isVisible: true`)
- **Actions:** Navigate versions, copy image to clipboard
- **No toolbar** (no quick actions defined)

**Note:** No server file shown - likely uses a different generation flow (image generation tools).

---

### 4. Sheet Artifact (`sheet/`)

**Purpose:** Spreadsheet data (CSV format)

**Client (`client.tsx`):**
- Spreadsheet grid editor
- Uses PapaParse for CSV parsing/unparsing
- **Actions:** Navigate versions, copy as CSV
- **Toolbar:**
  - "Format and clean data"
  - "Analyze and visualize data" (triggers Python code artifact)

**Server (`server.ts`):**
- Generates CSV data via AI
- Streams data as `data-sheetDelta`

---

## How It Works: The Artifact Lifecycle

### 1. Creation

```
User: "Write me an essay about AI"
         ↓
AI Tool Call: createDocument({ kind: "text", title: "..." })
         ↓
server.ts: onCreateDocument() streams content
         ↓
client.tsx: onStreamPart() accumulates delta chunks
         ↓
Artifact appears on screen when threshold reached
```

### 2. Streaming

- Server sends custom data types: `data-textDelta`, `data-codeDelta`, etc.
- Client's `onStreamPart` accumulates content
- UI updates in real-time as chunks arrive

### 3. Actions & Toolbar

- **Actions** = Header buttons (copy, version control)
- **Toolbar** = Quick AI prompts (floating at bottom of artifact)
- Both defined declaratively in artifact config

### 4. Version Control

- Each edit creates new DB entry with same ID, new timestamp
- Client can navigate versions with Undo/Redo
- Diff view for text artifacts

---

## Key Patterns

### Artifact Definition

Each artifact extends the `Artifact` class with:

```typescript
new Artifact<"text", Metadata>({
  kind: "text",                    // Unique identifier
  description: "...",               // For AI tool selection
  initialize: ({ setMetadata }) => {...},  // Setup
  onStreamPart: ({ streamPart }) => {...}, // Handle streaming
  content: (props) => <Component />,       // Render function
  actions: [...],                   // Header buttons
  toolbar: [...],                   // Quick actions
})
```

### Server Handler Pattern

```typescript
createDocumentHandler<"text">({
  kind: "text",
  onCreateDocument: async ({ title, dataStream }) => {
    // Generate initial content
    // Write to dataStream
    // Return final content
  },
  onUpdateDocument: async ({ document, description, dataStream }) => {
    // Update existing content
  }
})
```

---

## Special Features

### Code Execution

- Loads Pyodide (Python 3.11 in WebAssembly)
- Installs packages on-demand from imports
- Captures matplotlib plots as base64 images
- Shows loading states, errors, and output

### Smooth Streaming

- Uses `smoothStream({ chunking: "word" })` for natural typing effect
- Transient data parts don't persist to DB

### Metadata Management

- Each artifact can have custom metadata (suggestions, outputs, etc.)
- Persisted across sessions via Zustand store

---

## Custom Data Types

Defined in `src/lib/types.ts`:

```typescript
export type CustomUIDataTypes = {
  textDelta: string;      // Text streaming chunks
  imageDelta: string;     // Image base64 data
  sheetDelta: string;     // CSV data
  codeDelta: string;      // Code content
  suggestion: Suggestion; // Edit suggestions
  appendMessage: string;  // Append to message
  id: string;            // Document ID
  title: string;         // Document title
  kind: ArtifactKind;    // Artifact type
  clear: null;           // Clear artifact
  finish: null;          // Finish streaming
  usage: AppUsage;       // Token usage stats
};
```

---

## Adding a New Artifact Type

To add a new artifact type (e.g., "diagram"):

1. **Create folder**: `src/artifacts/diagram/`

2. **Create client.tsx**:
   ```typescript
   export const diagramArtifact = new Artifact({
     kind: "diagram",
     description: "Useful for creating diagrams",
     onStreamPart: ({ streamPart, setArtifact }) => {
       if (streamPart.type === "data-diagramDelta") {
         // Handle streaming
       }
     },
     content: DiagramEditor,
     actions: [...],
     toolbar: [...],
   });
   ```

3. **Create server.ts**:
   ```typescript
   export const diagramDocumentHandler = createDocumentHandler<"diagram">({
     kind: "diagram",
     onCreateDocument: async ({ title, dataStream }) => {
       // Generate diagram
     },
     onUpdateDocument: async ({ document, description, dataStream }) => {
       // Update diagram
     }
   });
   ```

4. **Register in artifact definitions**:
   - Add to `artifactDefinitions` array in `src/components/artifact.tsx`

5. **Add custom data type**:
   - Add `diagramDelta: string` to `CustomUIDataTypes` in `src/lib/types.ts`

6. **Update database schema**:
   - Add `"diagram"` to document `kind` enum in `src/lib/db/schema.ts`

---

This architecture makes it easy to extend the system with new content types while maintaining a consistent UX pattern!
