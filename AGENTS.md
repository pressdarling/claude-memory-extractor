# AGENTS.md - AI Assistant Guide

**Claude Memory Extractor**: A multi-dimensional memory extraction system for Claude Code conversations.

This document provides comprehensive guidance for AI assistants working on this codebase. It explains the architecture, conventions, workflows, and key concepts needed to contribute effectively.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Code Organization](#code-organization)
4. [Key Concepts](#key-concepts)
5. [Development Workflow](#development-workflow)
6. [Testing Strategy](#testing-strategy)
7. [Important Conventions](#important-conventions)
8. [Common Tasks](#common-tasks)
9. [Memory Extraction Philosophy](#memory-extraction-philosophy)
10. [Agent Design Principles](#agent-design-principles)
11. [Gotchas & Important Notes](#gotchas--important-notes)

---

## Project Overview

### Purpose

Claude Memory Extractor analyzes Claude Code conversation logs to extract **transferable lessons** that improve future interactions. It uses a multi-dimensional analytical framework combining:

- **Root Cause Analysis (Five Whys)** - Trace fundamental causes
- **Psychological Drivers** - Identify hidden motivations
- **Prevention Strategies** - Build concrete gate functions
- **Epistemic Humility** - Acknowledge uncertainty appropriately

### Current Status

**Production Ready ✅**
- 85% match to human ground truth validation
- Multi-dimensional analysis provides richer insights than single techniques
- Methodology detection distinguishes process lessons from technical fixes
- Epistemic humility prevents overconfident extraction on ambiguous cases

### Key Dependencies

- **Claude CLI**: Required for agent-based extraction
- **Node.js 18+**: Runtime environment
- **TypeScript 5.2+**: Strict typing with comprehensive checks
- **Commander**: CLI framework

---

## Architecture

### High-Level Flow

```
Claude Code Sessions (JSONL)
    ↓
SessionParser → reads ~/.claude/projects/*.jsonl
    ↓
SessionChunker → breaks conversations into manageable chunks
    ↓
AgentExtractor → analyzes chunks using multi-dimensional agent
    ↓
Markdown Files → structured memories with YAML frontmatter
```

### Core Components

#### 1. **SessionParser** (src/extraction/parser.ts)
- Reads JSONL files from `~/.claude/projects`
- Filters sessions by date
- Converts raw JSONL to Session objects
- Handles malformed messages gracefully

#### 2. **SessionChunker** (src/extraction/chunker.ts)
- Breaks long conversations into chunks
- Focuses on human-assistant exchanges
- Filters out noise (system messages, empty content)
- Creates overlapping context for continuity

#### 3. **AgentExtractor** (src/extraction/agent-extractor.ts)
- Invokes Claude CLI with specialized extraction prompt
- Uses multi-dimensional-extractor.md agent
- Writes markdown files with YAML frontmatter
- Handles confidence scoring and metadata

#### 4. **ExtractCommand** (src/commands/extract.ts)
- Orchestrates the extraction pipeline
- Manages directories and file I/O
- Tracks processing progress
- Updates last extraction timestamp

---

## Code Organization

```
claude-memory-extractor/
├── src/
│   ├── cli.ts                   # Main CLI entry point
│   ├── commands/
│   │   └── extract.ts           # Extract command orchestration
│   ├── extraction/
│   │   ├── parser.ts            # JSONL session parsing
│   │   ├── chunker.ts           # Conversation chunking
│   │   └── agent-extractor.ts   # Agent-based extraction
│   └── types/
│       ├── index.ts             # Central type exports
│       ├── session.ts           # Session/message types
│       └── memory.ts            # Memory/metadata types
├── agents/
│   ├── memory-extractor.md      # Original single-technique agent
│   └── multi-dimensional-extractor.md  # Current production agent (ACTIVE)
├── docs/
│   ├── research/                # Research findings and validation
│   ├── guides/                  # Implementation guides
│   └── experiments/             # Experimental results
├── tests/
│   └── unit/                    # Unit tests
│       ├── chunker.test.ts       # Session chunking
│       ├── llm-client.test.ts    # LLM client interactions
│       ├── memory-writer.test.ts # Memory persistence
│       ├── parser.test.ts        # JSONL parsing
│       ├── types.test.ts         # Type validation
│       └── vector-store.test.ts  # Vector storage
├── package.json                 # Dependencies and scripts
├── tsconfig.json               # TypeScript config (strict mode)
└── README.md                   # User-facing documentation
```

### File Naming Conventions

- **TypeScript files**: follow existing naming patterns (`parser.ts`, `chunker.ts`, `agent-extractor.ts`)
- **Type definitions**: Organized by domain (`session.ts`, `memory.ts`)
- **Agent prompts**: descriptive names (`multi-dimensional-extractor.md`)
- **Documentation**: organized by purpose (`research/`, `guides/`, `experiments/`)

---

## Key Concepts

### 1. Sessions

A **Session** represents a single Claude Code conversation:

```typescript
interface Session {
  id: string;           // Unique session identifier
  projectPath: string;  // Where the conversation occurred
  messages: SessionMessage[];
  startTime: Date;
  endTime: Date;
}
```

Sessions are stored as JSONL files in `~/.claude/projects/`. Each line is a `SessionMessage`.

### 2. Message Types

```typescript
interface SessionMessage {
  uuid: string;         // Unique message ID
  type: 'user' | 'assistant';
  timestamp: string;
  message: {
    role: 'user' | 'assistant';
    content: string | MessageContent[];  // Can be text or structured
  };
  // ... other metadata
}
```

**Important**: Content can be either a string OR an array of structured blocks (text, tool_use, tool_result).

### 3. Chunks

Conversations are broken into **chunks** for processing:

- Each chunk contains a subset of messages
- Focuses on meaningful human-assistant exchanges
- Skips system messages, empty content, tool spam
- Chunks maintain context for accurate extraction

### 4. Extracted Memories

Memories are stored as **Markdown files with YAML frontmatter**:

```markdown
---
id: "mem-2025-09-28T04-25-56-822Z-test-session-000"
created: "2025-09-28T04:25:56.822Z"
confidence: 4.5
certainty_reasoning: "Clear pattern with user corrections"
trigger: "when engineering decisions have multiple valid approaches"
tags: ["project:test-project", "type:pattern", "domain:technical"]
source:
  session: "test-session"
---

# Engineering Tradeoffs: When to Decide vs When to Acknowledge Ambiguity

[Multi-dimensional analysis with Root Cause, Psychological Driver,
Prevention Strategy sections, plus Epistemic Humility notes]
```

### 5. Multi-Dimensional Analysis

The current production agent (`multi-dimensional-extractor.md`) runs **three parallel analyses**:

1. **Root Cause (Five Whys)**: Traces fundamental causes through 5 levels
2. **Psychological Driver**: Identifies hidden motivations and fears
3. **Prevention Strategy**: Creates concrete gate functions

Then performs **epistemic humility check**:
- Confidence scoring (1-5 scale)
- Assumption validation
- Alternative interpretations
- Ambiguity detection
- Methodology vs technical lesson classification

---

## Development Workflow

### Setup

```bash
# Clone and install
git clone https://github.com/obra/claude-memory-extractor.git
cd claude-memory-extractor
npm install

# Build TypeScript
npm run build

# Link for global use (development)
npm link
```

### Development Commands

```bash
npm run build          # Compile TypeScript to dist/
npm run dev           # Watch mode with tsx
npm run typecheck     # Type checking without emit
npm run test          # Run Jest tests
npm run test:watch    # Watch mode for tests
npm run lint          # ESLint
```

### Branch Strategy

Development happens on feature branches prefixed with `claude/`:

```bash
# Example branch naming pattern
claude/feature-xyz-[session-id]
```

**Important**: All pushes must go to branches starting with `claude/` and ending with matching session ID, otherwise push will fail with 403.

### Git Workflow

```bash
# Make changes
git add .
git commit -m "Descriptive message"

# Push to feature branch
git push -u origin claude/[branch-name]
```

---

## Testing Strategy

### Current Test Coverage

Tests are in `tests/unit/`:

- `chunker.test.ts` - Session chunking logic
- `parser.test.ts` - JSONL parsing
- `types.test.ts` - Type validation
- `llm-client.test.ts` - LLM interaction
- `memory-writer.test.ts` - Memory file writing
- `vector-store.test.ts` - Vector storage (future)

### Testing Approach

1. **Unit tests**: Test individual components in isolation
2. **Integration tests**: Test full extraction pipeline (planned)
3. **Validation**: Ground truth comparison with human extractions

### Running Tests

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
```

---

## Important Conventions

### 1. ABOUTME Comments

Every TypeScript file starts with ABOUTME comments explaining its purpose:

```typescript
// ABOUTME: Central export point for all type definitions
// ABOUTME: Re-exports types from individual modules

export * from './session';
export * from './memory';
```

**Convention**: Always add ABOUTME comments to new files.

### 2. Strict TypeScript

The project uses **strict TypeScript** settings:

```json
{
  "strict": true,
  "noUnusedLocals": true,
  "noUnusedParameters": true,
  "noImplicitReturns": true,
  "noFallthroughCasesInSwitch": true
}
```

**Convention**: All code must pass strict type checking. No `any` without good reason.

### 3. Path Handling

Paths support tilde expansion:

```typescript
function expandPath(filePath?: string): string | undefined {
  if (!filePath) return undefined;
  if (filePath.startsWith('~')) {
    return path.join(os.homedir(), filePath.slice(1));
  }
  return filePath;
}
```

**Convention**: Always use `expandPath()` for user-provided paths.

### 4. Error Handling

Components handle errors gracefully and continue processing:

```typescript
try {
  const count = await extractor.extractFromChunk(chunk, session.id);
  if (count > 0) {
    process.stdout.write('✓');
  } else {
    process.stdout.write('.');
  }
} catch (error: any) {
  process.stdout.write('✗');
  console.error(`\n   ❌ Extraction error: ${error.message}`);
}
```

**Convention**: Fail gracefully, log errors, continue processing other items.

### 5. Progress Indicators

Use visual progress indicators for long-running operations:

```typescript
process.stdout.write('✓');  // Success
process.stdout.write('.');  // Skipped
process.stdout.write('✗');  // Error
```

---

## Common Tasks

### Adding a New Extraction Technique

1. **Update the agent prompt** (`agents/multi-dimensional-extractor.md`):
   - Add new analysis section to "Stage 1"
   - Update synthesis section to incorporate new dimension
   - Add examples demonstrating the technique

2. **Test on sample conversations**:
   ```bash
   claude-memory extract --since="2025-09-01T00:00:00" --dry-run
   ```

3. **Validate results**:
   - Compare against human ground truth
   - Check confidence scoring
   - Verify metadata structure

### Adding a New Command

1. **Create command file** in `src/commands/`:
   ```typescript
   // src/commands/search.ts
   export class SearchCommand {
     constructor(private options: SearchOptions) {}
     async execute(): Promise<void> {
       // Implementation
     }
   }
   ```

2. **Register in CLI** (`src/cli.ts`):
   ```typescript
   program
     .command('search')
     .description('🔎 Search extracted memories')
     .option('-q, --query <text>', 'Search query')
     .action(async (options) => {
       const command = new SearchCommand(options);
       await command.execute();
     });
   ```

### Modifying the Extraction Pipeline

The pipeline flow is:

```
SessionParser → SessionChunker → AgentExtractor
```

**To modify chunking logic**:
- Edit `src/extraction/chunker.ts`
- Update `chunkSession()` method
- Add tests in `tests/unit/chunker.test.ts`

**To modify extraction**:
- Edit `agents/multi-dimensional-extractor.md` (agent prompt)
- OR edit `src/extraction/agent-extractor.ts` (invocation logic)

### Debugging Extraction Issues

1. **Enable debug output** (add to agent-extractor.ts):
   ```typescript
   console.log('DEBUG: Chunk content:', chunk.messages.map(m => m.message.content));
   ```
   - `console.log` is acceptable for CLI output and temporary debugging.
   - Temporary debugging logs must be removed before merging, or replaced with the project's logging approach for persistent logs.

2. **Run single session**:
   ```bash
   claude-memory extract --since="2025-09-27T00:00:00" --dry-run
   ```

3. **Inspect temp files**:
   - Agent creates temp files in `/tmp/claude-extraction-sessions/`
   - Review raw conversation chunks
   - Check agent responses

---

## Memory Extraction Philosophy

### Core Principles

1. **DEFAULT TO EXTRACTING**: When uncertain, capture it with appropriate confidence level
2. **ACKNOWLEDGE AMBIGUITY**: Some situations have no single right answer
3. **LEARN FROM FAILURES**: Mistakes and corrections are most valuable
4. **PRESERVE CONTEXT**: Include why this matters for future work
5. **BE HONEST ABOUT CONFIDENCE**: High confidence requires strong evidence

### Methodology vs Technical Lessons

**CRITICAL DISTINCTION**:

**Methodology lessons** (HOW we think/solve problems):
- "Gather evidence to support hypotheses" ✅
- "Root cause analysis leads to better outcomes" ✅
- "Ask immediately when context is unclear" ✅

**Technical lessons** (WHAT the fix was):
- "Add logging to debug issues" ❌ (too specific)
- "The hasResult check was too narrow" ❌ (implementation detail)
- "Use sessions instead of JWT" ❌ (context-specific)

**When debugging conversations show multiple redirections from the user:**
- The lesson is almost always about METHODOLOGY (how to approach problems)
- NOT about the technical fix that eventually worked
- Extract the PROCESS that led to the solution, not the solution itself

### Confidence Scoring

```
5.0 - Absolute certainty (explicit user correction)
4.0 - High confidence (clear pattern, strong evidence)
3.0 - Moderate confidence (reasonable inference, some ambiguity)
2.0 - Low confidence (speculation, weak evidence)
1.0 - Very uncertain (pure hypothesis)
```

**If confidence < 4.0 OR genuine tradeoff detected**:
- Acknowledge uncertainty explicitly
- State alternative interpretations
- Clarify what the lesson depends on

---

## Agent Design Principles

### The Multi-Dimensional Approach

The current agent (`multi-dimensional-extractor.md`) uses **staged analysis**:

**Stage 1: Three Parallel Analyses**
- Run independently without influencing each other
- Each provides unique perspective
- All three feed into synthesis

**Stage 2: Synthesis with Epistemic Humility**
- Perform confidence check
- Validate assumptions
- Check for alternatives
- Detect ambiguity
- Classify lesson type (methodology vs technical)

### Why Multi-Dimensional?

Research showed:
- **Single techniques** (just Five Whys, just Self-Criticism) miss important aspects
- **Multi-dimensional** captures root causes, psychological drivers, AND prevention strategies
- **Epistemic humility** prevents overconfidence on ambiguous cases
- **85% match** to human ground truth validation

### Agent Invocation

The agent is invoked via Claude CLI:

```typescript
const agentPath = path.join(__dirname, '../../agents/multi-dimensional-extractor.md');
const agentPrompt = fs.readFileSync(agentPath, 'utf-8');

// Write conversation to temp file
const tempFile = `/tmp/claude-extraction-sessions/${sessionId}-chunk-${index}.txt`;
fs.writeFileSync(tempFile, conversationText);

// Invoke Claude CLI with agent prompt and temp file
const { stdout } = await execAsync(
  `claude --model sonnet --print \
--allowed-tools "Write" \
--add-dir "$(dirname ${agentPath})" \
"${agentPath}" < "${tempFile}"`
);
```

**Important**: Agent runs in isolated process via Claude CLI. No shared state.

---

## Gotchas & Important Notes

### 1. Content Structure Variance

Message content can be either **string** or **array**:

```typescript
// String format
message.content = "Hello world"

// Array format (with tools)
message.content = [
  { type: 'text', text: 'Running command...' },
  { type: 'tool_use', name: 'bash', input: { command: 'ls' } },
  { type: 'tool_result', content: 'file1.txt\nfile2.txt' }
]
```

**Always handle both cases**:

```typescript
const content = typeof msg.message.content === 'string'
  ? msg.message.content
  : msg.message.content.map(b => b.type === 'text' ? b.text : JSON.stringify(b)).join('');
```

### 2. Claude CLI Dependency

The system **requires Claude CLI** to be installed and authenticated:

```bash
# Check if Claude CLI is available
claude --version
```

If missing, extraction will fail. Document this clearly to users.

### 3. Token Costs

Extraction is **not free**:
- ~$0.50-2.00 per conversation depending on length
- Uses Claude API via CLI
- Be mindful when processing large datasets

### 4. Temp File Cleanup

Agent creates temp files in `/tmp/claude-extraction-sessions/`. These are cleaned up automatically after extraction:

```typescript
const tempDir = '/tmp/claude-extraction-sessions';
if (fs.existsSync(tempDir)) {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
```

### 5. JSONL Format Quirks

Sessions are JSONL (JSON Lines), not JSON arrays:

```typescript
// CORRECT: Read line by line
const lines = fileContent.split('\n');
for (const line of lines) {
  if (!line.trim()) continue;
  const message = JSON.parse(line);
  // ...
}

// WRONG: Don't try to parse entire file as JSON
const session = JSON.parse(fileContent); // ❌ Will fail
```

### 6. Path Tilde Expansion

Always expand `~` in user-provided paths:

```typescript
// User provides: "~/.claude/projects"
// Must expand to: "/home/user/.claude/projects"

if (filePath.startsWith('~')) {
  return path.join(os.homedir(), filePath.slice(1));
}
```

### 7. Git Ignored Directories

`.gitignore` excludes:
- `node_modules/`
- `dist/`
- `memories/`
- `index/`
- `.claude/`

**Never commit extracted memories** to the repository. They're user-specific data.

### 8. Research Documentation

Extensive research is documented in `docs/research/`:
- `agent-prompting-research.md` - Comparison of 15 extraction techniques
- `ground-truth-validation.md` - Human validation results (85% match)
- `research-summary.md` - Comprehensive overview

**Read these before modifying extraction logic.** They contain critical learnings about what works and what doesn't.

---

## Quick Reference

### Common File Locations

```
~/.claude/projects/              # Claude Code session JSONL files
~/.claude/memories/              # Default memories directory
~/.claude/memories/extracted/    # Subdirectory created during extraction for memory markdown files
/tmp/claude-extraction-sessions/ # Temporary chunk files (auto-cleaned)
./index/last-extraction.json     # Last extraction timestamp
```

### Environment Variables

```bash
CLAUDE_PROJECTS_DIR   # Override default projects directory
MEMORIES_DIR          # Override default memories directory
INDEX_DIR             # Override default index directory
```

### Key Types to Know

```typescript
Session              // Full conversation
SessionMessage       // Individual message
SessionChunk         // Subset of messages for analysis
ExtractedInsight     // Raw extraction result
Memory               // Stored memory with metadata
```

### Useful Commands

```bash
# Extract recent memories
claude-memory extract --since="2025-09-01T00:00:00"

# System info
claude-memory info

# Development
npm run build
npm run typecheck
npm test

# Link for global use
npm link
```

---

## Contributing Guidelines

### Before Making Changes

1. **Read the research documentation** (`docs/research/`)
2. **Understand the multi-dimensional approach**
3. **Review ground truth validation results**
4. **Check existing agent prompts**

### When Adding Features

1. **Update types** if adding new data structures
2. **Add ABOUTME comments** to new files
3. **Write tests** for new functionality
4. **Update README.md** for user-facing changes
5. **Update this AGENTS.md** for architecture changes

### Code Quality Standards

- **Strict TypeScript**: All code must pass `npm run typecheck`
- **No unused variables**: Enable `noUnusedLocals` and `noUnusedParameters`
- **Graceful error handling**: Catch errors, log them, continue processing
- **Clear naming**: Use descriptive variable and function names
- **Comments for complexity**: Explain non-obvious logic

### Pull Request Checklist

- [ ] Tests pass (`npm test`)
- [ ] Types check (`npm run typecheck`)
- [ ] Build succeeds (`npm run build`)
- [ ] ABOUTME comments added to new files
- [ ] Documentation updated (README.md and/or AGENTS.md)
- [ ] Temporary `console.log` statements have been removed, and persistent logs use the project's logging approach.
- [ ] Error handling is graceful
- [ ] Paths use tilde expansion where appropriate

---

## Appendix: Research Summary

### Experiments Conducted

1. **Experiment 1**: Tested 15 different prompting techniques
   - Five Whys, Self-Criticism, Socratic Method, etc.
   - Found multi-dimensional superior to single techniques

2. **Experiment 3**: Discovered agents show dangerous overconfidence
   - Agents pick sides on ambiguous tradeoffs
   - Added epistemic humility checks to prevent this

3. **Ground Truth Validation**: 16-snippet validation with human ground truth
   - Achieved 85% match rate
   - Methodology lessons more valuable than technical fixes

### Key Findings

- **Multi-dimensional analysis** captures more nuance than single techniques
- **Methodology lessons** (how to think) are more transferable than technical fixes (what was fixed)
- **Epistemic humility** is crucial for ambiguous cases
- **Confidence scoring** must be honest and evidence-based
- **Human calibration** essential for quality

### Future Research Directions

- Consensus flagging (>90% agreement triggers review)
- Null Hypothesis agent for "nothing went wrong" cases
- Automated comparison to human extractions
- Reinforcement learning from session feedback

---

## Version History

- **v1.0.0** - Production ready after ground truth validation
  - Multi-dimensional extraction agent
  - 85% match to human ground truth
  - Epistemic humility integrated
  - Methodology vs technical classification

---

**Last Updated**: 2025-11-24

**Maintained By**: Jesse Vincent <jesse@fsck.com> & Claude (Anthropic)

**License**: MIT
