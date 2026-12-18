import type {
  Achievement,
  CertDomain,
  CertProfile,
  CurriculumSession,
  LearningPhase,
  LearningWeek,
  PriorityLevel,
  Project,
  ProjectMilestone,
  SubtopicItem,
  TopicItem,
  UserPreferences,
} from "@/types/tracker";
import { TECHNOLOGY_PRIORITY_MAP } from "@/types/tracker";

interface RawTopicGroup {
  topicTitle: string;
  subtopics: string[];
}

interface RawSessionDef {
  date: string; // YYYY-MM-DD
  dayLabel: string;
  title: string;
  technology: string;
  priority?: PriorityLevel;
  estimatedMinutes?: number;
  description: string;
  practicalExercise: string;
  topicGroups: RawTopicGroup[];
}

interface RawWeekDef {
  weekNumber: number;
  phaseId: string;
  title: string;
  focusTechnology: string;
  rangeLabel: string;
  startDate: string;
  endDate: string;
  monthKey: "2027-01" | "2027-02" | "2027-03" | "2027-04";
  priority: PriorityLevel;
  targetHours: number;
  sessions: RawSessionDef[];
}

export const SEED_PHASES: LearningPhase[] = [
  {
    id: "phase-1",
    phaseNumber: 1,
    title: "Month 1 · Foundations: Python, LLMs & Prompting",
    description:
      "Python fluency, data tooling, APIs, Git workflow, LLM internals, prompt engineering, and Claude API foundations.",
    startDate: "2027-01-04",
    endDate: "2027-01-30",
    priority: "high",
  },
  {
    id: "phase-2",
    phaseNumber: 2,
    title: "Month 2 · Core Specialization: LangChain, RAG & Evaluation",
    description:
      "LangChain composition, production RAG pipelines, advanced retrieval & reranking, RAGAS, LLM-as-a-Judge, and observability.",
    startDate: "2027-02-01",
    endDate: "2027-02-27",
    priority: "very_high",
  },
  {
    id: "phase-3",
    phaseNumber: 3,
    title: "Month 3 · Core Specialization: LangGraph, Agentic AI & MCP",
    description:
      "Stateful LangGraph workflows, multi-agent orchestration, Model Context Protocol (MCP), DeepAgents fundamentals, and Agent Skills.",
    startDate: "2027-03-01",
    endDate: "2027-04-03",
    priority: "very_high",
  },
  {
    id: "phase-4",
    phaseNumber: 4,
    title: "Month 4 · Evaluation, Security, Cloud & Capstone",
    description:
      "Fine-tuning & LoRA/QLoRA, Agent evaluation & AI security, AWS/Azure deployment, Agentic Capstone, and Claude certification.",
    startDate: "2027-04-05",
    endDate: "2027-04-30",
    priority: "very_high",
  },
];

export const RAW_WEEKS: RawWeekDef[] = [
  {
    weekNumber: 1,
    phaseId: "phase-1",
    title: "Python Fundamentals",
    focusTechnology: "Python for AI",
    rangeLabel: "Jan 4–9",
    startDate: "2027-01-04",
    endDate: "2027-01-09",
    monthKey: "2027-01",
    priority: "high",
    targetHours: 9,
    sessions: [
      {
        date: "2027-01-04",
        dayLabel: "Monday, Jan 4, 2027",
        title: "Python environment and programming foundations",
        technology: "Python for AI",
        description:
          "Set up a clean Python development workflow with VS Code, isolated virtual environments, Jupyter, and modular imports.",
        practicalExercise:
          "Set up Python, VS Code, a virtual environment, and push your first modular starter project.",
        topicGroups: [
          {
            topicTitle: "Environment & Tooling",
            subtopics: [
              "Python installation",
              "VS Code",
              "Interpreter",
              "Virtual environments",
              "pip",
              "Package installation",
            ],
          },
          {
            topicTitle: "Workspace & Modules",
            subtopics: [
              "Jupyter Notebook",
              "Project structure",
              "Modules and imports",
            ],
          },
        ],
      },
      {
        date: "2027-01-05",
        dayLabel: "Tuesday, Jan 5, 2027",
        title: "Core Python data types",
        technology: "Python for AI",
        description:
          "Master primitive types, operators, type casting, and string manipulation essential for text and prompt processing.",
        practicalExercise:
          "Build a text-normalizer script practicing string slicing, formatting, and safe type conversions.",
        topicGroups: [
          {
            topicTitle: "Variables & Primitives",
            subtopics: [
              "Variables",
              "Integers, floats, booleans and strings",
              "Type conversion",
              "Operators",
            ],
          },
          {
            topicTitle: "String Processing",
            subtopics: ["String indexing and slicing", "String methods"],
          },
        ],
      },
      {
        date: "2027-01-06",
        dayLabel: "Wednesday, Jan 6, 2027",
        title: "Python collections",
        technology: "Python for AI",
        description:
          "Work fluently with lists, tuples, sets, dictionaries, nested payloads, and idiomatic comprehensions.",
        practicalExercise:
          "Create a data-transformation pipeline using lists, sets, dictionaries, and comprehensions.",
        topicGroups: [
          {
            topicTitle: "Core Data Structures",
            subtopics: [
              "Lists",
              "Tuples",
              "Sets",
              "Dictionaries",
              "Nested collections",
            ],
          },
          {
            topicTitle: "Collection Operations",
            subtopics: [
              "Indexing",
              "Mutability",
              "Comprehensions",
              "Common collection methods",
            ],
          },
        ],
      },
      {
        date: "2027-01-07",
        dayLabel: "Thursday, Jan 7, 2027",
        title: "Control flow and iteration",
        technology: "Python for AI",
        description:
          "Write expressive conditional logic and clean iteration patterns over structured records.",
        practicalExercise:
          "Build a simple data-filtering CLI utility using conditionals, enumerate, and zip.",
        topicGroups: [
          {
            topicTitle: "Branching & Loops",
            subtopics: [
              "if/elif/else",
              "for and while loops",
              "break and continue",
            ],
          },
          {
            topicTitle: "Iteration Utilities",
            subtopics: [
              "range",
              "enumerate",
              "zip",
              "Nested loops",
              "Iteration patterns",
            ],
          },
        ],
      },
      {
        date: "2027-01-08",
        dayLabel: "Friday, Jan 8, 2027",
        title: "Functions and reusable code",
        technology: "Python for AI",
        description:
          "Design clean, modular functions with explicit parameters, flexible signatures, and clear variable scoping.",
        practicalExercise:
          "Create a reusable Python utility module with documented functions and test cases.",
        topicGroups: [
          {
            topicTitle: "Function Signatures",
            subtopics: [
              "Function definitions",
              "Parameters",
              "Positional and keyword arguments",
              "Default arguments",
              "Return values",
            ],
          },
          {
            topicTitle: "Flexible Patterns & Scope",
            subtopics: ["*args and **kwargs", "lambda", "Scope"],
          },
        ],
      },
      {
        date: "2027-01-09",
        dayLabel: "Saturday, Jan 9, 2027",
        title: "Object-oriented programming",
        technology: "Python for AI",
        description:
          "Model domain entities and agent components cleanly using classes, inheritance, abstraction, and composition.",
        practicalExercise:
          "Build a small OOP-based document & tool registry application.",
        topicGroups: [
          {
            topicTitle: "Classes & State",
            subtopics: [
              "Classes and objects",
              "Constructors",
              "Instance and class attributes",
            ],
          },
          {
            topicTitle: "OOP Design Principles",
            subtopics: [
              "Inheritance",
              "Encapsulation",
              "Polymorphism",
              "Abstraction",
              "Composition",
            ],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 2,
    phaseId: "phase-1",
    title: "Python for AI, APIs and Git",
    focusTechnology: "Python for AI",
    rangeLabel: "Jan 11–16",
    startDate: "2027-01-11",
    endDate: "2027-01-16",
    monthKey: "2027-01",
    priority: "high",
    targetHours: 9,
    sessions: [
      {
        date: "2027-01-11",
        dayLabel: "Monday, Jan 11, 2027",
        title: "Advanced Python",
        technology: "Python for AI",
        description:
          "Apply Pythonic patterns—decorators, generators, context managers, type hints, and dataclasses—used throughout AI frameworks.",
        practicalExercise:
          "Create reusable typed dataclasses, a timing decorator, and a streaming generator helper.",
        topicGroups: [
          {
            topicTitle: "Pythonic Abstractions",
            subtopics: [
              "Decorators",
              "Generators",
              "Iterators",
              "Context managers",
            ],
          },
          {
            topicTitle: "Typing & Standard Library",
            subtopics: [
              "Type hints",
              "Dataclasses",
              "Useful standard-library modules",
            ],
          },
        ],
      },
      {
        date: "2027-01-12",
        dayLabel: "Tuesday, Jan 12, 2027",
        title: "NumPy foundations",
        technology: "Python for AI",
        description:
          "Understand vectorized array math and shapes that underpin embeddings and similarity scoring.",
        practicalExercise:
          "Implement vectorized cosine similarity and batch matrix operations in NumPy.",
        topicGroups: [
          {
            topicTitle: "Array Structures",
            subtopics: [
              "ndarray",
              "Array creation",
              "Dimensions and shapes",
              "Indexing",
              "Slicing",
            ],
          },
          {
            topicTitle: "Vectorized Math",
            subtopics: [
              "Broadcasting",
              "Vectorization",
              "Aggregation and mathematical operations",
            ],
          },
        ],
      },
      {
        date: "2027-01-13",
        dayLabel: "Wednesday, Jan 13, 2027",
        title: "Pandas and data preparation",
        technology: "Python for AI",
        description:
          "Load, clean, transform, and analyze tabular evaluation datasets and JSON logs using Pandas.",
        practicalExercise:
          "Clean and summarize a sample CSV/JSON dataset into an evaluation-ready table.",
        topicGroups: [
          {
            topicTitle: "DataFrames & I/O",
            subtopics: [
              "Series and DataFrames",
              "Reading CSV/JSON",
              "Filtering",
              "Sorting",
            ],
          },
          {
            topicTitle: "Data Cleaning & Aggregation",
            subtopics: [
              "Missing values",
              "Duplicates",
              "Grouping",
              "Joins",
              "Basic data cleaning",
            ],
          },
        ],
      },
      {
        date: "2027-01-14",
        dayLabel: "Thursday, Jan 14, 2027",
        title: "HTTP and REST APIs",
        technology: "Python for AI",
        description:
          "Understand client-server communication, REST verbs, headers, status codes, and resilient error handling.",
        practicalExercise:
          "Consume a public REST API with query parameters, headers, and error checks.",
        topicGroups: [
          {
            topicTitle: "HTTP Protocol Basics",
            subtopics: [
              "Client-server basics",
              "HTTP methods",
              "GET/POST/PUT/DELETE",
              "Status codes",
              "Headers",
            ],
          },
          {
            topicTitle: "Consuming APIs in Python",
            subtopics: [
              "Query parameters",
              "JSON",
              "requests library",
              "API errors",
            ],
          },
        ],
      },
      {
        date: "2027-01-15",
        dayLabel: "Friday, Jan 15, 2027",
        title: "Asynchronous Python and validation",
        technology: "Python for AI",
        description:
          "Execute concurrent LLM/API calls with asyncio and enforce strict schemas with Pydantic.",
        practicalExercise:
          "Build an asynchronous API client that validates JSON responses with Pydantic models.",
        topicGroups: [
          {
            topicTitle: "Async Concurrency",
            subtopics: [
              "async and await",
              "asyncio",
              "Coroutines",
              "Concurrent API calls",
              "Exception handling",
            ],
          },
          {
            topicTitle: "Schema Validation",
            subtopics: ["Pydantic models", "Data validation"],
          },
        ],
      },
      {
        date: "2027-01-16",
        dayLabel: "Saturday, Jan 16, 2027",
        title: "Git and GitHub workflow",
        technology: "Git & GitHub",
        priority: "supporting",
        description:
          "Manage branches, pull requests, merge conflicts, and secret hygiene for clean engineering workflows.",
        practicalExercise:
          "Create a GitHub repo with feature branches, a pull request merge, .gitignore, and README.",
        topicGroups: [
          {
            topicTitle: "Core Git Operations",
            subtopics: [
              "Repositories",
              "init",
              "clone",
              "add",
              "commit",
              "push",
              "pull",
            ],
          },
          {
            topicTitle: "Collaboration & Hygiene",
            subtopics: [
              "Branches",
              "Merge",
              "Pull requests",
              "Conflict resolution",
              ".gitignore",
              "README",
              "Environment secrets",
            ],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 3,
    phaseId: "phase-1",
    title: "LLM Engineering Fundamentals",
    focusTechnology: "LLM Engineering",
    rangeLabel: "Jan 18–23",
    startDate: "2027-01-18",
    endDate: "2027-01-23",
    monthKey: "2027-01",
    priority: "high",
    targetHours: 9,
    sessions: [
      {
        date: "2027-01-18",
        dayLabel: "Monday, Jan 18, 2027",
        title: "Introduction to LLMs and transformers",
        technology: "LLM Engineering",
        description:
          "Map the AI landscape and understand how Transformer models generate text autoregressively.",
        practicalExercise:
          "Document the end-to-end LLM generation lifecycle and compare encoder vs decoder models.",
        topicGroups: [
          {
            topicTitle: "AI & Generative Landscape",
            subtopics: [
              "AI vs ML vs deep learning vs generative AI",
              "LLM capabilities and limitations",
            ],
          },
          {
            topicTitle: "Transformer Overview",
            subtopics: [
              "Transformer overview",
              "Encoder vs decoder",
              "Autoregressive generation",
            ],
          },
        ],
      },
      {
        date: "2027-01-19",
        dayLabel: "Tuesday, Jan 19, 2027",
        title: "Tokens and context windows",
        technology: "LLM Engineering",
        description:
          "Understand subword tokenization, context budgets, truncation risks, and cost/token counting.",
        practicalExercise:
          "Run tokenizer experiments measuring token counts across code, prose, and JSON payloads.",
        topicGroups: [
          {
            topicTitle: "Tokenization Mechanics",
            subtopics: ["Tokenization", "Tokens vs words", "Vocabulary", "Tokenizers"],
          },
          {
            topicTitle: "Context Budgets",
            subtopics: [
              "Context-window limits",
              "Input/output tokens",
              "Truncation",
              "Token counting",
            ],
          },
        ],
      },
      {
        date: "2027-01-20",
        dayLabel: "Wednesday, Jan 20, 2027",
        title: "Embeddings and semantic similarity",
        technology: "LLM Engineering",
        description:
          "Represent text as dense vectors and rank semantic closeness beyond exact keyword matching.",
        practicalExercise:
          "Generate embeddings for sample passages and rank query matches by cosine similarity.",
        topicGroups: [
          {
            topicTitle: "Vector Representations",
            subtopics: [
              "Embedding concepts",
              "Vector representations",
              "Dimensions",
            ],
          },
          {
            topicTitle: "Similarity & Applications",
            subtopics: [
              "Cosine similarity",
              "Semantic similarity vs keyword matching",
              "Embedding use cases",
            ],
          },
        ],
      },
      {
        date: "2027-01-21",
        dayLabel: "Thursday, Jan 21, 2027",
        title: "Attention and transformer internals",
        technology: "LLM Engineering",
        description:
          "Grasp self-attention, Q/K/V projections, multi-head attention, and positional encoding conceptually.",
        practicalExercise:
          "Annotate a Transformer block diagram explaining Q/K/V flow and multi-head attention.",
        topicGroups: [
          {
            topicTitle: "Attention Mechanism",
            subtopics: [
              "Self-attention",
              "Queries, keys and values",
              "Multi-head attention",
            ],
          },
          {
            topicTitle: "Block Architecture",
            subtopics: [
              "Positional information",
              "Transformer blocks",
              "High-level model flow",
            ],
          },
        ],
      },
      {
        date: "2027-01-22",
        dayLabel: "Friday, Jan 22, 2027",
        title: "LLM inference and generation",
        technology: "LLM Engineering",
        description:
          "Tune decoding parameters and evaluate latency, throughput, determinism, and model trade-offs.",
        practicalExercise:
          "Benchmark temperature, top-p, and max tokens across deterministic vs creative tasks.",
        topicGroups: [
          {
            topicTitle: "Sampling & Decoding",
            subtopics: [
              "Inference",
              "Temperature",
              "top-p",
              "top-k",
              "Max output tokens",
            ],
          },
          {
            topicTitle: "Performance & Model Choice",
            subtopics: [
              "Latency",
              "Throughput",
              "Deterministic vs variable output",
              "Model selection trade-offs",
            ],
          },
        ],
      },
      {
        date: "2027-01-23",
        dayLabel: "Saturday, Jan 23, 2027",
        title: "LLM APIs and application patterns",
        technology: "LLM Engineering",
        description:
          "Build production-minded API wrappers with streaming, structured output, retries, and rate-limit handling.",
        practicalExercise:
          "Build a streaming CLI chatbot with retry/backoff and structured error handling.",
        topicGroups: [
          {
            topicTitle: "Chat API Essentials",
            subtopics: [
              "API keys",
              "Chat messages and roles",
              "System instructions",
              "Model invocation",
            ],
          },
          {
            topicTitle: "Production Patterns",
            subtopics: [
              "Streaming",
              "Structured outputs",
              "Retries",
              "Rate limits",
              "Error handling",
            ],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 4,
    phaseId: "phase-1",
    title: "Prompt Engineering and Claude API",
    focusTechnology: "Prompt Engineering",
    rangeLabel: "Jan 25–30",
    startDate: "2027-01-25",
    endDate: "2027-01-30",
    monthKey: "2027-01",
    priority: "high",
    targetHours: 9,
    sessions: [
      {
        date: "2027-01-25",
        dayLabel: "Monday, Jan 25, 2027",
        title: "Prompt engineering foundations",
        technology: "Prompt Engineering",
        description:
          "Write clear, unambiguous prompts with well-defined system roles, constraints, and output formats.",
        practicalExercise:
          "Refactor an ambiguous prompt into a structured specification and compare output quality.",
        topicGroups: [
          {
            topicTitle: "Prompt Anatomy",
            subtopics: [
              "Instruction clarity",
              "System and user prompts",
              "Role and context",
            ],
          },
          {
            topicTitle: "Constraints & Iteration",
            subtopics: [
              "Constraints",
              "Output format",
              "Examples",
              "Prompt structure and iteration",
            ],
          },
        ],
      },
      {
        date: "2027-01-26",
        dayLabel: "Tuesday, Jan 26, 2027",
        title: "Prompting techniques",
        technology: "Prompt Engineering",
        description:
          "Choose between zero-shot, few-shot, role prompting, delimiters, and reusable templates.",
        practicalExercise:
          "Compare zero-shot vs few-shot accuracy on a classification or extraction task.",
        topicGroups: [
          {
            topicTitle: "Shot-Based & Role Prompting",
            subtopics: ["Zero-shot", "One-shot", "Few-shot", "Role prompting"],
          },
          {
            topicTitle: "Structural Techniques",
            subtopics: [
              "Task decomposition",
              "Delimiters",
              "Examples",
              "Prompt templates",
            ],
          },
        ],
      },
      {
        date: "2027-01-27",
        dayLabel: "Wednesday, Jan 27, 2027",
        title: "Reasoning-oriented prompting",
        technology: "Prompt Engineering",
        description:
          "Guide multi-step reasoning, self-checking, and critique-and-revise workflows while knowing their limits.",
        practicalExercise:
          "Build a multi-step critique-and-revise prompt pipeline for a complex analytical query.",
        topicGroups: [
          {
            topicTitle: "Decomposition & Planning",
            subtopics: [
              "Step decomposition",
              "Planning prompts",
              "Self-checking",
            ],
          },
          {
            topicTitle: "Verification & Limits",
            subtopics: [
              "Self-consistency concepts",
              "Critique-and-revise patterns",
              "Limitations of elicited reasoning",
            ],
          },
        ],
      },
      {
        date: "2027-01-28",
        dayLabel: "Thursday, Jan 28, 2027",
        title: "Structured output and tool calling",
        technology: "Prompt Engineering",
        description:
          "Enforce JSON schemas with Pydantic validation and handle tool call arguments and schema failures.",
        practicalExercise:
          "Build an LLM extractor returning validated Pydantic JSON with tool-call fallback handling.",
        topicGroups: [
          {
            topicTitle: "Structured Schemas",
            subtopics: ["JSON outputs", "Schemas", "Pydantic validation"],
          },
          {
            topicTitle: "Tool Calling Contract",
            subtopics: [
              "Function calling",
              "Tool definitions",
              "Arguments",
              "Tool result handling",
              "Schema failures",
            ],
          },
        ],
      },
      {
        date: "2027-01-29",
        dayLabel: "Friday, Jan 29, 2027",
        title: "Claude API foundations",
        technology: "Prompt Engineering",
        description:
          "Master Anthropic's Messages API, system instructions, streaming, tool use, and error handling.",
        practicalExercise:
          "Build a Claude-powered assistant using the Messages API with streaming and tool use.",
        topicGroups: [
          {
            topicTitle: "Anthropic Messages API",
            subtopics: [
              "Anthropic API concepts",
              "Messages API",
              "Model selection",
              "System parameter",
              "Messages",
            ],
          },
          {
            topicTitle: "Streaming, Tools & Reliability",
            subtopics: [
              "Streaming",
              "Tool use",
              "Authentication and error handling",
            ],
          },
        ],
      },
      {
        date: "2027-01-30",
        dayLabel: "Saturday, Jan 30, 2027",
        title: "Prompt safety and testing",
        technology: "Prompt Engineering",
        description:
          "Defend against prompt injection, mitigate hallucinations, and version-test prompts systematically.",
        practicalExercise:
          "Create a reusable versioned prompt library with adversarial regression test cases.",
        topicGroups: [
          {
            topicTitle: "Safety & Grounding",
            subtopics: [
              "Prompt injection",
              "Hallucinations",
              "Instruction conflicts",
              "Context management",
            ],
          },
          {
            topicTitle: "Prompt Ops & Regression",
            subtopics: [
              "Prompt versioning",
              "Test cases",
              "Regression testing",
              "Prompt library",
            ],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 5,
    phaseId: "phase-2",
    title: "LangChain",
    focusTechnology: "LangChain",
    rangeLabel: "Feb 1–6",
    startDate: "2027-02-01",
    endDate: "2027-02-06",
    monthKey: "2027-02",
    priority: "high",
    targetHours: 9,
    sessions: [
      {
        date: "2027-02-01",
        dayLabel: "Monday, Feb 1, 2027",
        title: "LangChain architecture and models",
        technology: "LangChain",
        description:
          "Navigate the modular LangChain ecosystem, chat model wrappers, message types, and invoke/batch patterns.",
        practicalExercise:
          "Build a multi-turn LangChain chat wrapper using invoke and batch calls.",
        topicGroups: [
          {
            topicTitle: "Ecosystem & Integrations",
            subtopics: [
              "LangChain ecosystem",
              "Installation",
              "Integrations",
              "Chat models",
            ],
          },
          {
            topicTitle: "Model Invocation",
            subtopics: [
              "Model configuration",
              "Messages",
              "invoke and batch patterns",
            ],
          },
        ],
      },
      {
        date: "2027-02-02",
        dayLabel: "Tuesday, Feb 2, 2027",
        title: "Prompt templates and output parsers",
        technology: "LangChain",
        description:
          "Compose parameterized chat prompt templates and parse structured outputs cleanly.",
        practicalExercise:
          "Build a reusable ChatPromptTemplate with structured output parsing and error recovery.",
        topicGroups: [
          {
            topicTitle: "Template Composition",
            subtopics: [
              "PromptTemplate",
              "ChatPromptTemplate",
              "Variables",
              "Few-shot templates",
            ],
          },
          {
            topicTitle: "Output Parsing",
            subtopics: [
              "Output parsers",
              "Structured output",
              "Parsing and validation errors",
            ],
          },
        ],
      },
      {
        date: "2027-02-03",
        dayLabel: "Wednesday, Feb 3, 2027",
        title: "LCEL and runnable composition",
        technology: "LangChain",
        description:
          "Compose declarative pipelines with LCEL runnables, parallel branches, and streaming support.",
        practicalExercise:
          "Build a multi-step LCEL chain combining RunnableParallel and RunnablePassthrough.",
        topicGroups: [
          {
            topicTitle: "Runnable Primitives",
            subtopics: [
              "LangChain Expression Language",
              "RunnableSequence",
              "RunnableParallel",
              "RunnableLambda",
              "RunnablePassthrough",
            ],
          },
          {
            topicTitle: "Pipeline Execution",
            subtopics: ["Composition", "Streaming and batch"],
          },
        ],
      },
      {
        date: "2027-02-04",
        dayLabel: "Thursday, Feb 4, 2027",
        title: "Documents and ingestion",
        technology: "LangChain",
        description:
          "Load documents into standardized Document objects with metadata and split them cleanly.",
        practicalExercise:
          "Ingest multiple PDFs/text files, preserve metadata, and test recursive chunking.",
        topicGroups: [
          {
            topicTitle: "Document Loaders",
            subtopics: [
              "Document objects",
              "Loaders",
              "PDF and text loaders",
              "Metadata",
            ],
          },
          {
            topicTitle: "Text Splitting",
            subtopics: [
              "Text splitting",
              "Recursive character splitter",
              "Chunk size and overlap",
            ],
          },
        ],
      },
      {
        date: "2027-02-05",
        dayLabel: "Friday, Feb 5, 2027",
        title: "Embeddings, vector stores and retrievers",
        technology: "LangChain",
        description:
          "Index chunks into FAISS or Chroma and expose filtered retriever interfaces.",
        practicalExercise:
          "Create a document semantic search app with metadata-filtered top-k retrieval.",
        topicGroups: [
          {
            topicTitle: "Indexing & Vector Stores",
            subtopics: [
              "Embedding integrations",
              "FAISS",
              "Chroma",
              "Vector indexing",
            ],
          },
          {
            topicTitle: "Retrieval Interfaces",
            subtopics: [
              "Similarity search",
              "top-k",
              "Retriever interfaces",
              "Metadata filtering",
            ],
          },
        ],
      },
      {
        date: "2027-02-06",
        dayLabel: "Saturday, Feb 6, 2027",
        title: "Tools, agents and tracing",
        technology: "LangChain",
        description:
          "Define typed tools, execute basic tool-calling loops, and inspect callbacks and traces.",
        practicalExercise:
          "Build a tool-calling agent with two external tools and callback logging.",
        topicGroups: [
          {
            topicTitle: "Tools & Execution",
            subtopics: [
              "Tool definitions",
              "Tool schemas",
              "Tool calling",
              "Agent concepts",
              "Agent execution loop",
            ],
          },
          {
            topicTitle: "Callbacks & Debugging",
            subtopics: [
              "Callbacks",
              "Errors",
              "Tracing and debugging introduction",
            ],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 6,
    phaseId: "phase-2",
    title: "RAG Fundamentals",
    focusTechnology: "RAG Engineering",
    rangeLabel: "Feb 8–13",
    startDate: "2027-02-08",
    endDate: "2027-02-13",
    monthKey: "2027-02",
    priority: "very_high",
    targetHours: 9,
    sessions: [
      {
        date: "2027-02-08",
        dayLabel: "Monday, Feb 8, 2027",
        title: "RAG architecture",
        technology: "RAG Engineering",
        description:
          "Understand end-to-end indexing and retrieval pipelines, grounding, and when RAG beats fine-tuning.",
        practicalExercise:
          "Design an architecture diagram comparing indexing vs online retrieval pipelines.",
        topicGroups: [
          {
            topicTitle: "Core RAG Rationale",
            subtopics: [
              "Retrieval-Augmented Generation",
              "Why RAG",
              "RAG vs fine-tuning",
            ],
          },
          {
            topicTitle: "Pipeline Architecture",
            subtopics: [
              "Indexing pipeline",
              "Retrieval pipeline",
              "Grounding",
              "Knowledge freshness",
            ],
          },
        ],
      },
      {
        date: "2027-02-09",
        dayLabel: "Tuesday, Feb 9, 2027",
        title: "Document ingestion pipeline",
        technology: "RAG Engineering",
        description:
          "Extract clean text and structured metadata across PDF, DOCX, TXT, and HTML sources.",
        practicalExercise:
          "Build a resilient multi-format document ingestion and normalization pipeline.",
        topicGroups: [
          {
            topicTitle: "Multi-Format Extraction",
            subtopics: [
              "PDF, DOCX, TXT and HTML ingestion",
              "Text extraction",
              "Preprocessing",
            ],
          },
          {
            topicTitle: "Metadata & Reliability",
            subtopics: [
              "Metadata extraction",
              "Document normalization",
              "Ingestion errors",
            ],
          },
        ],
      },
      {
        date: "2027-02-10",
        dayLabel: "Wednesday, Feb 10, 2027",
        title: "Chunking strategies",
        technology: "RAG Engineering",
        description:
          "Compare fixed, recursive, sentence, and semantic chunking strategies and overlap trade-offs.",
        practicalExercise:
          "Benchmark 3 chunk sizes and overlap ratios on sample technical documents.",
        topicGroups: [
          {
            topicTitle: "Chunking Methods",
            subtopics: [
              "Fixed-size chunking",
              "Recursive splitting",
              "Sentence-based chunking",
              "Semantic chunking introduction",
            ],
          },
          {
            topicTitle: "Chunk Tuning",
            subtopics: ["Chunk size", "Overlap", "Trade-offs"],
          },
        ],
      },
      {
        date: "2027-02-11",
        dayLabel: "Thursday, Feb 11, 2027",
        title: "Embedding and indexing pipeline",
        technology: "RAG Engineering",
        description:
          "Generate embeddings, manage vector dimensions, and handle index updates and deletions.",
        practicalExercise:
          "Build an incremental FAISS indexer supporting document updates and deletions.",
        topicGroups: [
          {
            topicTitle: "Embedding Pipeline",
            subtopics: [
              "Embedding models",
              "Vector dimensions",
              "Embedding generation",
              "Cosine similarity",
            ],
          },
          {
            topicTitle: "Index Lifecycle",
            subtopics: [
              "Vector storage",
              "Indexing",
              "Update and deletion concepts",
            ],
          },
        ],
      },
      {
        date: "2027-02-12",
        dayLabel: "Friday, Feb 12, 2027",
        title: "Vector database concepts",
        technology: "RAG Engineering",
        description:
          "Compare local vs managed vector stores, collections, metadata filters, and persistence.",
        practicalExercise:
          "Implement a persistent Chroma collection with rich metadata filtering.",
        topicGroups: [
          {
            topicTitle: "Vector Store Landscape",
            subtopics: [
              "FAISS vs Chroma vs managed vector databases",
              "Collections",
              "Database selection criteria",
            ],
          },
          {
            topicTitle: "Query & Persistence",
            subtopics: [
              "Metadata",
              "Filters",
              "Similarity metrics",
              "Persistence",
            ],
          },
        ],
      },
      {
        date: "2027-02-13",
        dayLabel: "Saturday, Feb 13, 2027",
        title: "End-to-end basic RAG",
        technology: "RAG Engineering",
        description:
          "Connect retrieval to grounded generation with source citations and unanswerable-query handling.",
        practicalExercise:
          "Build a complete end-to-end RAG Q&A app returning inline citations and fallback refusals.",
        topicGroups: [
          {
            topicTitle: "Retrieval & Context Assembly",
            subtopics: [
              "Query embedding",
              "Retrieval",
              "top-k context",
              "Prompt construction",
            ],
          },
          {
            topicTitle: "Grounded Answers",
            subtopics: [
              "Grounded generation",
              "Source metadata",
              "Citations",
              "Answer handling",
            ],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 7,
    phaseId: "phase-2",
    title: "Advanced RAG",
    focusTechnology: "Advanced RAG",
    rangeLabel: "Feb 15–20",
    startDate: "2027-02-15",
    endDate: "2027-02-20",
    monthKey: "2027-02",
    priority: "very_high",
    targetHours: 9,
    sessions: [
      {
        date: "2027-02-15",
        dayLabel: "Monday, Feb 15, 2027",
        title: "Retrieval strategies",
        technology: "Advanced RAG",
        description:
          "Contrast dense semantic search against sparse BM25 lexical search and know where each excels.",
        practicalExercise:
          "Compare BM25 keyword retrieval vs dense semantic retrieval on exact IDs and conceptual queries.",
        topicGroups: [
          {
            topicTitle: "Dense vs Sparse Retrieval",
            subtopics: [
              "Dense retrieval",
              "Sparse retrieval",
              "Keyword search",
              "BM25",
              "Semantic retrieval",
            ],
          },
          {
            topicTitle: "Relevance Analysis",
            subtopics: ["Relevance", "Retrieval trade-offs"],
          },
        ],
      },
      {
        date: "2027-02-16",
        dayLabel: "Tuesday, Feb 16, 2027",
        title: "Hybrid search",
        technology: "Advanced RAG",
        description:
          "Combine dense and sparse signals with Reciprocal Rank Fusion (RRF) and metadata constraints.",
        practicalExercise:
          "Implement a hybrid BM25 + vector retriever using Reciprocal Rank Fusion.",
        topicGroups: [
          {
            topicTitle: "Fusion Algorithms",
            subtopics: [
              "Combining dense and sparse retrieval",
              "Score fusion",
              "Reciprocal Rank Fusion (RRF)",
            ],
          },
          {
            topicTitle: "Filtered Ranking",
            subtopics: ["Metadata filtering", "Ranking considerations"],
          },
        ],
      },
      {
        date: "2027-02-17",
        dayLabel: "Wednesday, Feb 17, 2027",
        title: "Query transformation",
        technology: "Advanced RAG",
        description:
          "Improve recall on complex or vague user questions using rewriting, expansion, decomposition, and HyDE.",
        practicalExercise:
          "Implement query rewriting, multi-query expansion, and HyDE in your RAG retriever.",
        topicGroups: [
          {
            topicTitle: "Rewriting & Expansion",
            subtopics: [
              "Query rewriting",
              "Query expansion",
              "Multi-query retrieval",
              "Handling ambiguous questions",
            ],
          },
          {
            topicTitle: "Decomposition & Routing",
            subtopics: ["Decomposition", "HyDE", "Query routing"],
          },
        ],
      },
      {
        date: "2027-02-18",
        dayLabel: "Thursday, Feb 18, 2027",
        title: "Reranking",
        technology: "Advanced RAG",
        description:
          "Boost top-N precision by rescoring initial candidates with cross-encoder rerankers.",
        practicalExercise:
          "Add a two-stage retrieve-then-rerank pipeline and measure top-3 relevance gain.",
        topicGroups: [
          {
            topicTitle: "Encoder Architectures",
            subtopics: ["Bi-encoders vs cross-encoders", "Reranking pipeline"],
          },
          {
            topicTitle: "Scoring & Providers",
            subtopics: [
              "Relevance scores",
              "top-N selection",
              "Cohere rerankers and open-source alternatives",
            ],
          },
        ],
      },
      {
        date: "2027-02-19",
        dayLabel: "Friday, Feb 19, 2027",
        title: "Advanced chunking and retrieval",
        technology: "Advanced RAG",
        description:
          "Decouple small search units from rich synthesis context via parent-child, sentence-window, and contextual retrieval.",
        practicalExercise:
          "Implement and compare parent-child retrieval vs contextual retrieval on long PDFs.",
        topicGroups: [
          {
            topicTitle: "Context-Preserving Retrieval",
            subtopics: [
              "Parent-child retrieval",
              "Contextual retrieval",
              "Sentence-window retrieval",
            ],
          },
          {
            topicTitle: "Hierarchical Indexing",
            subtopics: ["Hierarchical indexing", "Metadata-aware retrieval"],
          },
        ],
      },
      {
        date: "2027-02-20",
        dayLabel: "Saturday, Feb 20, 2027",
        title: "Advanced RAG architectures",
        technology: "Advanced RAG",
        description:
          "Design adaptive, corrective (CRAG), Self-RAG, and multi-source routed retrieval architectures.",
        practicalExercise:
          "Design an adaptive/corrective RAG workflow with retrieval quality grading and fallback.",
        topicGroups: [
          {
            topicTitle: "Reflective & Corrective Patterns",
            subtopics: [
              "Corrective RAG (CRAG)",
              "Adaptive RAG",
              "Self-RAG concepts",
            ],
          },
          {
            topicTitle: "Architectural Selection",
            subtopics: [
              "Retrieval routing",
              "Multi-source retrieval",
              "Choosing an architecture",
            ],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 8,
    phaseId: "phase-2",
    title: "RAG Evaluation and Observability",
    focusTechnology: "RAG Evaluation & AI Evaluation",
    rangeLabel: "Feb 22–27",
    startDate: "2027-02-22",
    endDate: "2027-02-27",
    monthKey: "2027-02",
    priority: "very_high",
    targetHours: 9,
    sessions: [
      {
        date: "2027-02-22",
        dayLabel: "Monday, Feb 22, 2027",
        title: "Evaluation dataset design",
        technology: "RAG Evaluation & AI Evaluation",
        description:
          "Build high-signal golden datasets with ground truth, reference answers, synthetic test questions, and offline/online splits.",
        practicalExercise:
          "Create a 30-question golden evaluation dataset with ground-truth contexts and edge cases.",
        topicGroups: [
          {
            topicTitle: "RAG Evaluation & Golden Datasets",
            subtopics: [
              "RAG evaluation fundamentals",
              "Ground truth",
              "Golden datasets",
              "Ground-truth creation",
              "Representative questions",
              "Test question generation",
            ],
          },
          {
            topicTitle: "Dataset Quality & Splits",
            subtopics: [
              "Reference answers",
              "Evaluation dataset quality",
              "Evaluation splits",
              "Edge cases",
              "Offline vs online evaluation",
            ],
          },
        ],
      },
      {
        date: "2027-02-23",
        dayLabel: "Tuesday, Feb 23, 2027",
        title: "Retrieval metrics",
        technology: "RAG Evaluation & AI Evaluation",
        description:
          "Quantify retriever ranking quality using Precision@K, Recall@K, MRR, NDCG, Hit Rate, Context Precision, and Context Recall.",
        practicalExercise:
          "Write a Python evaluator computing Precision@K, Recall@K, MRR, NDCG, and Hit Rate.",
        topicGroups: [
          {
            topicTitle: "Ranking & Retrieval Metrics",
            subtopics: [
              "Precision@K",
              "Recall@K",
              "Mean Reciprocal Rank (MRR)",
              "NDCG",
              "Hit Rate",
            ],
          },
          {
            topicTitle: "Context Quality & Interpretation",
            subtopics: [
              "Context Precision",
              "Context Recall",
              "Retrieval Relevance",
              "Relevance labels",
              "Interpreting retrieval results",
            ],
          },
        ],
      },
      {
        date: "2027-02-24",
        dayLabel: "Wednesday, Feb 24, 2027",
        title: "Generation quality & LLM evaluation metrics",
        technology: "RAG Evaluation & AI Evaluation",
        description:
          "Assess faithfulness, groundedness, factual correctness, hallucination detection, instruction following, and structured output validity.",
        practicalExercise:
          "Evaluate generated RAG & LLM outputs against reference answers for faithfulness and correctness.",
        topicGroups: [
          {
            topicTitle: "RAG Generation Quality",
            subtopics: [
              "Faithfulness",
              "Answer Relevancy",
              "Answer Correctness",
              "Factual Correctness",
              "Context relevance",
              "Groundedness",
              "Citation correctness",
              "Hallucination Detection",
              "Reference-based evaluation",
            ],
          },
          {
            topicTitle: "LLM & General AI Evaluation",
            subtopics: [
              "LLM evaluation fundamentals",
              "Model output quality",
              "Response correctness",
              "Instruction following",
              "Structured output validation",
              "Factual consistency",
            ],
          },
        ],
      },
      {
        date: "2027-02-25",
        dayLabel: "Thursday, Feb 25, 2027",
        title: "RAGAS and LLM-as-a-judge",
        technology: "RAG Evaluation & AI Evaluation",
        description:
          "Implement the RAGAS evaluation pipeline alongside calibrated LLM-as-a-Judge, pairwise comparison, and human evaluation.",
        practicalExercise:
          "Run a RAGAS benchmark + pairwise LLM-as-a-Judge comparison and log results in the Experiment Tracker.",
        topicGroups: [
          {
            topicTitle: "RAGAS Framework",
            subtopics: [
              "RAGAS architecture and purpose",
              "RAGAS evaluation pipeline",
              "RAGAS concepts",
              "Metric selection",
              "Reference-based and reference-free evaluation",
              "Faithfulness evaluation",
              "Evaluating complete RAG pipelines",
              "Interpreting evaluation results",
            ],
          },
          {
            topicTitle: "LLM-as-a-Judge & Human Eval",
            subtopics: [
              "LLM-as-a-Judge",
              "Judge prompt design",
              "Evaluator reliability",
              "Evaluator limitations and calibration",
              "Model comparison",
              "Pairwise evaluation",
              "Human evaluation",
            ],
          },
        ],
      },
      {
        date: "2027-02-26",
        dayLabel: "Friday, Feb 26, 2027",
        title: "RAG failure analysis & regression testing",
        technology: "RAG Evaluation & AI Evaluation",
        description:
          "Diagnose hallucinations, chunking/retrieval failures, and build deterministic regression suites.",
        practicalExercise:
          "Identify, categorize, and fix 5 real RAG failure cases with regression tests.",
        topicGroups: [
          {
            topicTitle: "Failure Taxonomy",
            subtopics: [
              "Hallucinations",
              "Missing context",
              "Irrelevant retrieval",
              "Chunking failures",
              "Query mismatch",
              "Citation validation",
            ],
          },
          {
            topicTitle: "Systematic Verification",
            subtopics: [
              "Error categorization and fixes",
              "Deterministic testing",
              "Regression testing",
            ],
          },
        ],
      },
      {
        date: "2027-02-27",
        dayLabel: "Saturday, Feb 27, 2027",
        title: "RAG tracing, cost and latency monitoring",
        technology: "RAG Evaluation & AI Evaluation",
        description:
          "Instrument LangSmith traces, inspect spans, compare dataset runs, and evaluate latency, token consumption, and cost.",
        practicalExercise:
          "Trace your RAG pipeline end-to-end and compare two retrieval configs by quality, latency, and cost.",
        topicGroups: [
          {
            topicTitle: "Tracing & Experiment Runs",
            subtopics: [
              "LangSmith introduction",
              "Traces",
              "Spans",
              "Dataset experiments",
              "Comparing runs",
              "Debugging",
            ],
          },
          {
            topicTitle: "Latency, Tokens & Cost",
            subtopics: [
              "Latency evaluation",
              "Token consumption",
              "Cost evaluation",
            ],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 9,
    phaseId: "phase-3",
    title: "LangGraph Fundamentals",
    focusTechnology: "LangGraph",
    rangeLabel: "Mar 1–6",
    startDate: "2027-03-01",
    endDate: "2027-03-06",
    monthKey: "2027-03",
    priority: "very_high",
    targetHours: 9,
    sessions: [
      {
        date: "2027-03-01",
        dayLabel: "Monday, Mar 1, 2027",
        title: "LangGraph introduction",
        technology: "LangGraph",
        description:
          "Understand why stateful graph orchestration outperforms rigid chains for cyclic agent workflows.",
        practicalExercise:
          "Install LangGraph and run a minimal introductory stateful graph.",
        topicGroups: [
          {
            topicTitle: "Motivation & Core Concepts",
            subtopics: [
              "Why LangGraph",
              "LangChain vs LangGraph",
              "Workflows vs agents",
            ],
          },
          {
            topicTitle: "Graph Orchestration Setup",
            subtopics: [
              "Graph-based orchestration",
              "Installation",
              "Core concepts",
            ],
          },
        ],
      },
      {
        date: "2027-03-02",
        dayLabel: "Tuesday, Mar 2, 2027",
        title: "Graph structure",
        technology: "LangGraph",
        description:
          "Build and compile StateGraph definitions using nodes, edges, START, END, and execution lifecycles.",
        practicalExercise:
          "Create and invoke a 3-node StateGraph transforming shared state step by step.",
        topicGroups: [
          {
            topicTitle: "Graph Building Blocks",
            subtopics: ["StateGraph", "State", "Nodes", "Edges", "START", "END"],
          },
          {
            topicTitle: "Compilation & Lifecycle",
            subtopics: [
              "Graph compilation",
              "Invocation",
              "Graph execution lifecycle",
            ],
          },
        ],
      },
      {
        date: "2027-03-03",
        dayLabel: "Wednesday, Mar 3, 2027",
        title: "State and reducers",
        technology: "LangGraph",
        description:
          "Design typed graph state schemas with TypedDict, MessagesState, and custom reducer functions.",
        practicalExercise:
          "Build a multi-step graph using MessagesState and a custom list-append reducer.",
        topicGroups: [
          {
            topicTitle: "State Schemas",
            subtopics: ["TypedDict", "MessagesState", "State schemas"],
          },
          {
            topicTitle: "Reducers & Updates",
            subtopics: [
              "Reducers",
              "State updates",
              "Shared state",
              "Message handling",
            ],
          },
        ],
      },
      {
        date: "2027-03-04",
        dayLabel: "Thursday, Mar 4, 2027",
        title: "Conditional routing and loops",
        technology: "LangGraph",
        description:
          "Implement conditional edges, cyclic refinement loops, stopping criteria, and recursion safety.",
        practicalExercise:
          "Build a conditional routing graph with a bounded self-correction loop.",
        topicGroups: [
          {
            topicTitle: "Dynamic Branching",
            subtopics: [
              "Conditional edges",
              "Branching",
              "Routing functions",
              "Dynamic workflows",
            ],
          },
          {
            topicTitle: "Loops & Guardrails",
            subtopics: [
              "Loops",
              "Termination conditions",
              "Recursion limits",
            ],
          },
        ],
      },
      {
        date: "2027-03-05",
        dayLabel: "Friday, Mar 5, 2027",
        title: "LLM and tool integration",
        technology: "LangGraph",
        description:
          "Wire chat models to ToolNode and tools_condition to create an inspectable ReAct-style agent loop.",
        practicalExercise:
          "Build a LangGraph tool-calling agent with custom Python tools and tools_condition.",
        topicGroups: [
          {
            topicTitle: "Model & Tool Wiring",
            subtopics: [
              "Chat model integration",
              "ToolNode",
              "tools_condition",
              "Tool schemas",
            ],
          },
          {
            topicTitle: "Agent Control Loop",
            subtopics: ["Model-driven tool selection", "Agent loop"],
          },
        ],
      },
      {
        date: "2027-03-06",
        dayLabel: "Saturday, Mar 6, 2027",
        title: "Workflow patterns",
        technology: "LangGraph",
        description:
          "Implement sequential, parallel fan-out, routing, and orchestrator-worker patterns in LangGraph.",
        practicalExercise:
          "Build a parallel research-and-synthesize workflow using orchestrator-worker nodes.",
        topicGroups: [
          {
            topicTitle: "Core Workflow Topologies",
            subtopics: [
              "Sequential workflows",
              "Parallel execution",
              "Routing",
              "Orchestrator-worker",
            ],
          },
          {
            topicTitle: "Design Trade-offs",
            subtopics: ["Workflow vs agent design", "Composing nodes"],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 10,
    phaseId: "phase-3",
    title: "Advanced LangGraph",
    focusTechnology: "LangGraph",
    rangeLabel: "Mar 8–13",
    startDate: "2027-03-08",
    endDate: "2027-03-13",
    monthKey: "2027-03",
    priority: "very_high",
    targetHours: 9,
    sessions: [
      {
        date: "2027-03-08",
        dayLabel: "Monday, Mar 8, 2027",
        title: "Checkpointing and persistence",
        technology: "LangGraph",
        description:
          "Persist graph state across turns and crashes using thread IDs, checkpointers, and state recovery.",
        practicalExercise:
          "Create a persistent multi-turn assistant that resumes conversations by thread ID.",
        topicGroups: [
          {
            topicTitle: "Checkpointer Mechanics",
            subtopics: [
              "Checkpointers",
              "Checkpoints",
              "Threads",
              "InMemorySaver",
            ],
          },
          {
            topicTitle: "Durability & Recovery",
            subtopics: [
              "Database-backed persistence",
              "Recovery",
              "Resuming execution",
            ],
          },
        ],
      },
      {
        date: "2027-03-09",
        dayLabel: "Tuesday, Mar 9, 2027",
        title: "Memory in LangGraph",
        technology: "LangGraph",
        description:
          "Separate thread-scoped short-term conversation state from cross-thread long-term memory stores.",
        practicalExercise:
          "Build a chatbot combining thread-scoped context with a cross-thread user-preference store.",
        topicGroups: [
          {
            topicTitle: "Memory Scopes",
            subtopics: [
              "Short-term memory",
              "Long-term memory",
              "Stores",
              "Thread-scoped state",
            ],
          },
          {
            topicTitle: "Memory Operations",
            subtopics: ["Memory retrieval", "Memory update strategies"],
          },
        ],
      },
      {
        date: "2027-03-10",
        dayLabel: "Wednesday, Mar 10, 2027",
        title: "Human-in-the-loop",
        technology: "LangGraph",
        description:
          "Pause graph execution with interrupts, inspect/edit state, and require human approval before sensitive tools.",
        practicalExercise:
          "Build an agent that pauses before executing a write/external tool until approved.",
        topicGroups: [
          {
            topicTitle: "Interrupt & Resume",
            subtopics: ["Interrupts", "Resume", "Approval workflows"],
          },
          {
            topicTitle: "State Intervention",
            subtopics: [
              "State inspection",
              "State editing",
              "Human review before tool execution",
            ],
          },
        ],
      },
      {
        date: "2027-03-11",
        dayLabel: "Thursday, Mar 11, 2027",
        title: "Subgraphs and multi-agent composition",
        technology: "LangGraph",
        description:
          "Compose modular nested subgraphs with clean input/output schemas and controlled shared state.",
        practicalExercise:
          "Create a parent LangGraph orchestrating two specialized child subgraphs.",
        topicGroups: [
          {
            topicTitle: "Modular Graphs",
            subtopics: ["Subgraphs", "Nested graphs", "Graph composition"],
          },
          {
            topicTitle: "State Boundaries",
            subtopics: [
              "Shared state",
              "Input/output boundaries",
              "Multi-agent graph design",
            ],
          },
        ],
      },
      {
        date: "2027-03-12",
        dayLabel: "Friday, Mar 12, 2027",
        title: "Streaming and debugging",
        technology: "LangGraph",
        description:
          "Stream tokens and node state updates in real time and visualize graph execution for debugging.",
        practicalExercise:
          "Build a streaming LangGraph runner emitting live node events and token chunks.",
        topicGroups: [
          {
            topicTitle: "Streaming Modes",
            subtopics: [
              "Streaming modes",
              "Token streaming",
              "State updates",
              "Execution events",
            ],
          },
          {
            topicTitle: "Inspection",
            subtopics: ["Graph visualization", "Debugging and inspection"],
          },
        ],
      },
      {
        date: "2027-03-13",
        dayLabel: "Saturday, Mar 13, 2027",
        title: "Reliability and durable execution",
        technology: "LangGraph",
        description:
          "Harden graphs against tool/API failures with retries, timeouts, fallback nodes, and recursion limits.",
        practicalExercise:
          "Build a fault-tolerant LangGraph pipeline with retry policies and a fallback node.",
        topicGroups: [
          {
            topicTitle: "Fault Tolerance",
            subtopics: [
              "Error handling",
              "Retries",
              "Timeouts",
              "Fallback nodes",
            ],
          },
          {
            topicTitle: "Execution Safety",
            subtopics: [
              "Recursion limits",
              "Fault tolerance",
              "Durable execution concepts",
            ],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 11,
    phaseId: "phase-3",
    title: "Agentic AI Engineering",
    focusTechnology: "Agentic AI",
    rangeLabel: "Mar 15–20",
    startDate: "2027-03-15",
    endDate: "2027-03-20",
    monthKey: "2027-03",
    priority: "very_high",
    targetHours: 9,
    sessions: [
      {
        date: "2027-03-15",
        dayLabel: "Monday, Mar 15, 2027",
        title: "Agentic AI foundations",
        technology: "Agentic AI",
        description:
          "Distinguish deterministic workflows from autonomous agents and design clear autonomy boundaries.",
        practicalExercise:
          "Write an architecture spec defining perception, reasoning, action, and autonomy bounds for a target agent.",
        topicGroups: [
          {
            topicTitle: "Agency & Autonomy",
            subtopics: [
              "Agents vs workflows",
              "Autonomous systems",
              "Autonomy boundaries",
              "Use cases",
            ],
          },
          {
            topicTitle: "Agent Control Loop",
            subtopics: [
              "Agent loop",
              "Observation, reasoning and action",
            ],
          },
        ],
      },
      {
        date: "2027-03-16",
        dayLabel: "Tuesday, Mar 16, 2027",
        title: "Planning and execution",
        technology: "Agentic AI",
        description:
          "Implement task decomposition, Plan-and-Execute, ReAct, and reflection loops while handling planning failure modes.",
        practicalExercise:
          "Build a Plan-and-Execute agent that dynamically updates its plan after tool observations.",
        topicGroups: [
          {
            topicTitle: "Planning Architectures",
            subtopics: [
              "Task decomposition",
              "Plan-and-execute",
              "ReAct pattern",
            ],
          },
          {
            topicTitle: "Iterative Refinement",
            subtopics: [
              "Reflection",
              "Iterative problem solving",
              "Planning limitations",
            ],
          },
        ],
      },
      {
        date: "2027-03-17",
        dayLabel: "Wednesday, Mar 17, 2027",
        title: "Tool use and execution safety",
        technology: "Agentic AI",
        description:
          "Design unambiguous tool schemas, validate arguments, recover from tool errors, and enforce permission boundaries.",
        practicalExercise:
          "Build an agent integrating multiple API/DB tools with schema validation and safe retry recovery.",
        topicGroups: [
          {
            topicTitle: "Tool Engineering",
            subtopics: [
              "Function schemas",
              "Tool selection",
              "Validation",
              "API and database tools",
            ],
          },
          {
            topicTitle: "Execution Safety",
            subtopics: ["Tool errors", "Retries", "Permission boundaries"],
          },
        ],
      },
      {
        date: "2027-03-18",
        dayLabel: "Thursday, Mar 18, 2027",
        title: "Agent memory",
        technology: "Agentic AI",
        description:
          "Design working, conversation, episodic, semantic, and external memory retrieval and update pipelines.",
        practicalExercise:
          "Implement an agent with semantic + episodic memory persisted across sessions.",
        topicGroups: [
          {
            topicTitle: "Memory Taxonomy",
            subtopics: [
              "Conversation memory",
              "Working memory",
              "Episodic memory",
              "Semantic memory",
            ],
          },
          {
            topicTitle: "External Memory Systems",
            subtopics: ["External memory", "Retrieval and updates"],
          },
        ],
      },
      {
        date: "2027-03-19",
        dayLabel: "Friday, Mar 19, 2027",
        title: "Multi-agent systems",
        technology: "Agentic AI",
        description:
          "Build supervisor-worker topologies with clear specialist delegation, shared state, and agent boundaries.",
        practicalExercise:
          "Build a supervisor agent coordinating a Researcher and a Synthesizer specialist agent.",
        topicGroups: [
          {
            topicTitle: "Multi-Agent Topologies",
            subtopics: [
              "Supervisor architecture",
              "Specialist agents",
              "Delegation",
              "Communication",
            ],
          },
          {
            topicTitle: "Coordination & Boundaries",
            subtopics: ["Shared state", "Coordination", "Agent boundaries"],
          },
        ],
      },
      {
        date: "2027-03-20",
        dayLabel: "Saturday, Mar 20, 2027",
        title: "Advanced agent patterns",
        technology: "Agentic AI",
        description:
          "Apply evaluator-optimizer loops, critic agents, parallel execution, routing, and strict stopping criteria.",
        practicalExercise:
          "Build an evaluator-optimizer agent with a quality critic and explicit stopping criteria.",
        topicGroups: [
          {
            topicTitle: "Self-Improving Loops",
            subtopics: [
              "Evaluator-optimizer",
              "Critic agents",
              "Reflection loops",
            ],
          },
          {
            topicTitle: "Parallel & Routed Control",
            subtopics: [
              "Parallel agents",
              "Routing",
              "Orchestration",
              "Stopping criteria",
            ],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 12,
    phaseId: "phase-3",
    title: "MCP (Model Context Protocol)",
    focusTechnology: "MCP",
    rangeLabel: "Mar 22–27",
    startDate: "2027-03-22",
    endDate: "2027-03-27",
    monthKey: "2027-03",
    priority: "high",
    targetHours: 9,
    sessions: [
      {
        date: "2027-03-22",
        dayLabel: "Monday, Mar 22, 2027",
        title: "MCP architecture and concepts",
        technology: "MCP",
        description:
          "Understand why MCP standardizes tool/context integration across hosts, clients, and servers.",
        practicalExercise:
          "Study MCP protocol lifecycle and configure local MCP tooling.",
        topicGroups: [
          {
            topicTitle: "Protocol Foundations",
            subtopics: [
              "Model Context Protocol",
              "Why MCP",
              "MCP vs APIs",
              "Hosts",
              "Clients",
              "Servers",
            ],
          },
          {
            topicTitle: "Lifecycle & Handshake",
            subtopics: [
              "Protocol lifecycle",
              "Capabilities negotiation overview",
            ],
          },
        ],
      },
      {
        date: "2027-03-23",
        dayLabel: "Tuesday, Mar 23, 2027",
        title: "Build an MCP server",
        technology: "MCP",
        description:
          "Initialize and structure a Python MCP server using the official SDK.",
        practicalExercise:
          "Create and run a minimal local Python MCP server project.",
        topicGroups: [
          {
            topicTitle: "Python SDK & Setup",
            subtopics: [
              "Python MCP SDK",
              "Server initialization",
              "Project structure",
            ],
          },
          {
            topicTitle: "Server Runtime",
            subtopics: [
              "Server lifecycle",
              "Local development",
              "Basic server execution",
            ],
          },
        ],
      },
      {
        date: "2027-03-24",
        dayLabel: "Wednesday, Mar 24, 2027",
        title: "MCP tools",
        technology: "MCP",
        description:
          "Expose well-described, schema-validated tools with clear error returns from an MCP server.",
        practicalExercise:
          "Add 3 typed tools with input validation and error handling to your MCP server.",
        topicGroups: [
          {
            topicTitle: "Tool Contracts",
            subtopics: [
              "Tool definitions",
              "Names and descriptions",
              "Input schemas",
              "Parameters",
            ],
          },
          {
            topicTitle: "Execution & Responses",
            subtopics: ["Execution", "Return content", "Error handling"],
          },
        ],
      },
      {
        date: "2027-03-25",
        dayLabel: "Thursday, Mar 25, 2027",
        title: "MCP resources and prompts",
        technology: "MCP",
        description:
          "Expose read-only resources, URI templates, and reusable prompt primitives.",
        practicalExercise:
          "Implement dynamic resource templates and reusable prompts in your MCP server.",
        topicGroups: [
          {
            topicTitle: "Resources",
            subtopics: [
              "Resources",
              "Resource templates",
              "Resource discovery",
            ],
          },
          {
            topicTitle: "Prompt Primitives",
            subtopics: [
              "Prompt primitives",
              "Reusable prompts",
              "Client consumption",
            ],
          },
        ],
      },
      {
        date: "2027-03-26",
        dayLabel: "Friday, Mar 26, 2027",
        title: "MCP clients and transports",
        technology: "MCP",
        description:
          "Connect MCP clients over STDIO and Streamable HTTP with appropriate auth and access control.",
        practicalExercise:
          "Write an MCP client connecting to your server over STDIO and Streamable HTTP.",
        topicGroups: [
          {
            topicTitle: "Transports",
            subtopics: [
              "Client connections",
              "STDIO",
              "Streamable HTTP",
              "Transport selection",
            ],
          },
          {
            topicTitle: "Security & Access",
            subtopics: [
              "Authentication concepts",
              "Authorization and access control",
            ],
          },
        ],
      },
      {
        date: "2027-03-27",
        dayLabel: "Saturday, Mar 27, 2027",
        title: "MCP integration and security",
        technology: "MCP",
        description:
          "Debug with MCP Inspector, connect multiple servers to an agent, and enforce permission boundaries.",
        practicalExercise:
          "Inspect your server with MCP Inspector and wire it into your LangGraph agent.",
        topicGroups: [
          {
            topicTitle: "Agent Integration",
            subtopics: [
              "MCP Inspector",
              "Connecting agents",
              "Tool discovery",
              "Multiple servers",
            ],
          },
          {
            topicTitle: "Hardening",
            subtopics: ["Permission boundaries", "Security considerations"],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 13,
    phaseId: "phase-3",
    title: "DeepAgents and Agent Skills",
    focusTechnology: "DeepAgents",
    rangeLabel: "Mar 29–Apr 3",
    startDate: "2027-03-29",
    endDate: "2027-04-03",
    monthKey: "2027-03",
    priority: "supporting",
    targetHours: 9,
    sessions: [
      {
        date: "2027-03-29",
        dayLabel: "Monday, Mar 29, 2027",
        title: "Deep Agents foundations",
        technology: "DeepAgents",
        priority: "supporting",
        description:
          "Understand DeepAgents harness architecture and how it builds on LangChain and LangGraph (practical fundamentals).",
        practicalExercise:
          "Install DeepAgents and execute a basic harness example to inspect its architecture.",
        topicGroups: [
          {
            topicTitle: "Harness Fundamentals",
            subtopics: [
              "Deep Agents concepts",
              "Agent harness",
              "Relationship to LangChain and LangGraph",
            ],
          },
          {
            topicTitle: "Use Cases & Setup",
            subtopics: ["Complex task use cases", "Setup and basic run"],
          },
        ],
      },
      {
        date: "2027-03-30",
        dayLabel: "Tuesday, Mar 30, 2027",
        title: "Planning and execution in Deep Agents",
        technology: "DeepAgents",
        priority: "supporting",
        description:
          "Explore built-in task planning, plan updates, and long-running decomposition loops.",
        practicalExercise:
          "Run a multi-step planning workflow and observe plan updates during execution.",
        topicGroups: [
          {
            topicTitle: "Plan Lifecycle",
            subtopics: [
              "Task planning",
              "Plan updates",
              "Execution loops",
            ],
          },
          {
            topicTitle: "Long-Running Decomposition",
            subtopics: [
              "Task decomposition",
              "Progress tracking",
              "Handling long-running tasks",
            ],
          },
        ],
      },
      {
        date: "2027-03-31",
        dayLabel: "Wednesday, Mar 31, 2027",
        title: "Subagents and delegation",
        technology: "DeepAgents",
        priority: "supporting",
        description:
          "Learn practical specialist delegation, context isolation, and result synthesis.",
        practicalExercise:
          "Build a small research coordinator delegating subtasks with isolated context.",
        topicGroups: [
          {
            topicTitle: "Delegation Model",
            subtopics: [
              "Subagents",
              "Specialist roles",
              "Parent-child execution",
              "Delegation",
            ],
          },
          {
            topicTitle: "Isolation & Synthesis",
            subtopics: [
              "Parallel work",
              "Context isolation",
              "Synthesis of results",
            ],
          },
        ],
      },
      {
        date: "2027-04-01",
        dayLabel: "Thursday, Apr 1, 2027",
        title: "Filesystem and context management",
        technology: "DeepAgents",
        priority: "supporting",
        description:
          "Manage context budgets using filesystem tools, task artifacts, and summarization.",
        practicalExercise:
          "Build a task runner that persists intermediate artifacts to disk to keep context clean.",
        topicGroups: [
          {
            topicTitle: "Filesystem Tooling",
            subtopics: [
              "Filesystem tools",
              "Reading and writing files",
              "Task artifacts",
              "Virtual filesystem concepts",
            ],
          },
          {
            topicTitle: "Context Hygiene",
            subtopics: ["Context management", "Summarization"],
          },
        ],
      },
      {
        date: "2027-04-02",
        dayLabel: "Friday, Apr 2, 2027",
        title: "Agent Skills foundations",
        technology: "Agent Skills",
        priority: "high",
        description:
          "Design modular, discoverable capabilities packaged as SKILL.md instruction bundles.",
        practicalExercise:
          "Author two reusable SKILL.md packages and test dynamic skill discovery.",
        topicGroups: [
          {
            topicTitle: "Skill Architecture",
            subtopics: [
              "Skills concept",
              "SKILL.md structure",
              "Skill instructions",
              "Reusable capabilities",
            ],
          },
          {
            topicTitle: "Discovery & Loading",
            subtopics: ["Skill discovery", "Loading and invoking skills"],
          },
        ],
      },
      {
        date: "2027-04-03",
        dayLabel: "Saturday, Apr 3, 2027",
        title: "Advanced skills and composition",
        technology: "Agent Skills",
        priority: "high",
        description:
          "Combine Skills with MCP tools, manage versioning/permissions, and understand Claude Code skills.",
        practicalExercise:
          "Integrate a custom Agent Skill alongside an MCP tool in a unified agent workflow.",
        topicGroups: [
          {
            topicTitle: "Composition & Governance",
            subtopics: [
              "Skill composition",
              "Testing",
              "Versioning",
              "Permissions",
            ],
          },
          {
            topicTitle: "Skills + MCP Ecosystem",
            subtopics: [
              "Claude Code skills",
              "MCP vs Skills",
              "Combining skills with tools",
            ],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 14,
    phaseId: "phase-4",
    title: "Fine-Tuning and Model Customization",
    focusTechnology: "Fine-Tuning & LoRA/QLoRA",
    rangeLabel: "Apr 5–10",
    startDate: "2027-04-05",
    endDate: "2027-04-10",
    monthKey: "2027-04",
    priority: "supporting",
    targetHours: 9,
    sessions: [
      {
        date: "2027-04-05",
        dayLabel: "Monday, Apr 5, 2027",
        title: "Fine-tuning foundations",
        technology: "Fine-Tuning & LoRA/QLoRA",
        description:
          "Understand pretraining vs SFT vs instruction tuning and decision criteria for RAG vs fine-tuning.",
        practicalExercise:
          "Write a decision matrix mapping 5 real tasks to Prompting vs RAG vs Fine-tuning.",
        topicGroups: [
          {
            topicTitle: "Tuning Concepts",
            subtopics: [
              "Pretraining vs fine-tuning",
              "Supervised fine-tuning (SFT)",
              "Instruction tuning",
            ],
          },
          {
            topicTitle: "Decision Criteria",
            subtopics: ["Use cases", "RAG vs fine-tuning decision criteria"],
          },
        ],
      },
      {
        date: "2027-04-06",
        dayLabel: "Tuesday, Apr 6, 2027",
        title: "Dataset preparation",
        technology: "Fine-Tuning & LoRA/QLoRA",
        description:
          "Curate clean, deduplicated JSONL instruction pairs with proper train/val/test splits.",
        practicalExercise:
          "Prepare and validate a clean JSONL instruction dataset with train/val/test splits.",
        topicGroups: [
          {
            topicTitle: "Data Formatting",
            subtopics: [
              "Instruction examples",
              "JSONL",
              "Input-output pairs",
            ],
          },
          {
            topicTitle: "Quality & Splitting",
            subtopics: [
              "Cleaning",
              "Deduplication",
              "Quality checks",
              "Train-validation-test split",
            ],
          },
        ],
      },
      {
        date: "2027-04-07",
        dayLabel: "Wednesday, Apr 7, 2027",
        title: "Fine-tuning workflow",
        technology: "Fine-Tuning & LoRA/QLoRA",
        description:
          "Walk through Hugging Face Transformers, Datasets tokenization, training loops, and checkpoints.",
        practicalExercise:
          "Run a lightweight Hugging Face fine-tuning notebook on a small instruction dataset.",
        topicGroups: [
          {
            topicTitle: "HF Stack & Tokenization",
            subtopics: [
              "Hugging Face Transformers",
              "Datasets",
              "Tokenization",
            ],
          },
          {
            topicTitle: "Training Lifecycle",
            subtopics: [
              "Training loop concepts",
              "Validation",
              "Checkpoints",
              "Experiment tracking",
            ],
          },
        ],
      },
      {
        date: "2027-04-08",
        dayLabel: "Thursday, Apr 8, 2027",
        title: "Parameter-efficient fine-tuning",
        technology: "Fine-Tuning & LoRA/QLoRA",
        description:
          "Apply PEFT and LoRA low-rank adapters to dramatically reduce trainable parameter counts.",
        practicalExercise:
          "Configure and run a small LoRA adapter experiment inspecting trainable parameter ratio.",
        topicGroups: [
          {
            topicTitle: "PEFT & LoRA Theory",
            subtopics: [
              "PEFT",
              "LoRA",
              "Low-rank adaptation",
              "Adapters",
            ],
          },
          {
            topicTitle: "LoRA Configuration",
            subtopics: [
              "Trainable parameters",
              "Target modules",
              "Configuration concepts",
            ],
          },
        ],
      },
      {
        date: "2027-04-09",
        dayLabel: "Friday, Apr 9, 2027",
        title: "QLoRA and quantization",
        technology: "Fine-Tuning & LoRA/QLoRA",
        description:
          "Understand 4-bit/8-bit quantization, VRAM budgets, and QLoRA accuracy/memory trade-offs.",
        practicalExercise:
          "Calculate VRAM requirements for 7B/8B models under FP16 vs 8-bit vs 4-bit QLoRA.",
        topicGroups: [
          {
            topicTitle: "Quantization Basics",
            subtopics: [
              "QLoRA",
              "4-bit and 8-bit quantization",
              "Memory optimization",
            ],
          },
          {
            topicTitle: "Hardware Trade-offs",
            subtopics: ["GPU constraints", "Quantization trade-offs"],
          },
        ],
      },
      {
        date: "2027-04-10",
        dayLabel: "Saturday, Apr 10, 2027",
        title: "Fine-tuning evaluation",
        technology: "Fine-Tuning & LoRA/QLoRA",
        description:
          "Interpret loss curves, detect overfitting, benchmark against base models, and plan serving.",
        practicalExercise:
          "Compare base vs fine-tuned model outputs on your validation test set.",
        topicGroups: [
          {
            topicTitle: "Diagnostics",
            subtopics: [
              "Training and validation loss",
              "Overfitting",
              "Generalization",
            ],
          },
          {
            topicTitle: "Benchmarking & Serving",
            subtopics: [
              "Baseline comparison",
              "Model evaluation",
              "Deployment considerations",
            ],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 15,
    phaseId: "phase-4",
    title: "Agent Evaluation, AI Security and Observability",
    focusTechnology: "Agent Evaluation & AI Security",
    rangeLabel: "Apr 12–17",
    startDate: "2027-04-12",
    endDate: "2027-04-17",
    monthKey: "2027-04",
    priority: "very_high",
    targetHours: 9,
    sessions: [
      {
        date: "2027-04-12",
        dayLabel: "Monday, Apr 12, 2027",
        title: "Agent evaluation foundations",
        technology: "Agent Evaluation & AI Security",
        description:
          "Measure task success rate, goal completion, trajectory quality, and tool-selection/call/argument accuracy.",
        practicalExercise:
          "Create an agent evaluation test suite covering tool selection, argument schemas, and expected trajectories.",
        topicGroups: [
          {
            topicTitle: "Outcome & Trajectory Metrics",
            subtopics: [
              "Task success rate",
              "Goal completion",
              "Trajectory evaluation",
              "Expected outcomes",
              "Evaluation datasets",
            ],
          },
          {
            topicTitle: "Tool Call Accuracy",
            subtopics: [
              "Tool selection accuracy",
              "Tool call accuracy",
              "Tool argument correctness",
            ],
          },
        ],
      },
      {
        date: "2027-04-13",
        dayLabel: "Tuesday, Apr 13, 2027",
        title: "Agent evaluation methods",
        technology: "Agent Evaluation & AI Security",
        description:
          "Evaluate planning quality, workflow correctness, completion time, trajectory assertions, and LLM judges.",
        practicalExercise:
          "Run automated trajectory + deterministic assertion evaluations on your LangGraph agent and log cases in Agent Eval Tracker.",
        topicGroups: [
          {
            topicTitle: "Evaluation Techniques",
            subtopics: [
              "LangSmith evaluations",
              "Trajectory comparison",
              "LLM-as-a-judge",
              "Deterministic assertions",
            ],
          },
          {
            topicTitle: "Quality & Regression",
            subtopics: [
              "Planning quality",
              "Workflow correctness",
              "Task completion time",
              "Evaluator reliability",
              "Regression testing",
            ],
          },
        ],
      },
      {
        date: "2027-04-14",
        dayLabel: "Wednesday, Apr 14, 2027",
        title: "Agent reliability engineering",
        technology: "Agent Evaluation & AI Security",
        description:
          "Engineer resilient agents with idempotency, retries, rate limits, error recovery, and fallback paths.",
        practicalExercise:
          "Simulate tool timeouts and malformed outputs to verify agent error recovery and state resume.",
        topicGroups: [
          {
            topicTitle: "Resilience Primitives",
            subtopics: [
              "Agent reliability",
              "Retries",
              "Timeouts",
              "Rate limits",
              "Idempotency",
            ],
          },
          {
            topicTitle: "Recovery & Fallbacks",
            subtopics: [
              "State recovery",
              "Error recovery",
              "Fallback strategies",
              "Failure modes",
              "Resilience testing",
            ],
          },
        ],
      },
      {
        date: "2027-04-15",
        dayLabel: "Thursday, Apr 15, 2027",
        title: "AI and agent security",
        technology: "Agent Evaluation & AI Security",
        description:
          "Threat-model agent systems against direct/indirect prompt injection, data exfiltration, and excessive agency.",
        practicalExercise:
          "Run red-team prompt injection and untrusted-tool-output tests against your agent.",
        topicGroups: [
          {
            topicTitle: "Injection & Exfiltration",
            subtopics: [
              "Prompt injection",
              "Indirect prompt injection",
              "Data leakage",
              "Untrusted content",
            ],
          },
          {
            topicTitle: "Agency Risks",
            subtopics: [
              "Excessive agency",
              "Tool abuse",
              "Threat modeling",
            ],
          },
        ],
      },
      {
        date: "2027-04-16",
        dayLabel: "Friday, Apr 16, 2027",
        title: "Guardrails and safe execution",
        technology: "Agent Evaluation & AI Security",
        description:
          "Enforce input/output validation, Pydantic schemas, human approval gates, and least-privilege tool controls.",
        practicalExercise:
          "Implement input/output guardrails and human-approval gates for high-impact tool calls.",
        topicGroups: [
          {
            topicTitle: "Validation Guardrails",
            subtopics: [
              "Input validation",
              "Output validation",
              "Pydantic",
              "Content filtering",
            ],
          },
          {
            topicTitle: "Least Privilege & Approval",
            subtopics: [
              "Human approval",
              "Least privilege",
              "Tool permission controls",
            ],
          },
        ],
      },
      {
        date: "2027-04-17",
        dayLabel: "Saturday, Apr 17, 2027",
        title: "Observability and cost monitoring",
        technology: "Agent Evaluation & AI Security",
        description:
          "Track production traces, structured logs, token burn, p95 latency, and root-cause debugging.",
        practicalExercise:
          "Build an agent telemetry summary tracking token usage, cost per task, and failure traces.",
        topicGroups: [
          {
            topicTitle: "Telemetry & Traces",
            subtopics: ["Tracing", "Logs", "Metrics", "Monitoring"],
          },
          {
            topicTitle: "Economics & Debugging",
            subtopics: [
              "Token consumption",
              "Latency",
              "Cost tracking",
              "Debugging production failures",
            ],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 16,
    phaseId: "phase-4",
    title: "AWS and Azure Fundamentals",
    focusTechnology: "AWS / Azure",
    rangeLabel: "Apr 19–24",
    startDate: "2027-04-19",
    endDate: "2027-04-24",
    monthKey: "2027-04",
    priority: "supporting",
    targetHours: 9,
    sessions: [
      {
        date: "2027-04-19",
        dayLabel: "Monday, Apr 19, 2027",
        title: "Cloud fundamentals and AWS basics",
        technology: "AWS / Azure",
        description:
          "Understand regions, availability zones, IAM least-privilege policies, security groups, and billing alerts.",
        practicalExercise:
          "Map out a least-privilege IAM role and billing budget plan for an AI deployment.",
        topicGroups: [
          {
            topicTitle: "Cloud Models & Topology",
            subtopics: [
              "IaaS, PaaS and SaaS",
              "Regions",
              "Availability zones",
              "Shared responsibility",
            ],
          },
          {
            topicTitle: "Identity & Cost Guardrails",
            subtopics: [
              "IAM",
              "Security groups",
              "Account safety and budgets",
            ],
          },
        ],
      },
      {
        date: "2027-04-20",
        dayLabel: "Tuesday, Apr 20, 2027",
        title: "AWS compute and storage",
        technology: "AWS / Azure",
        description:
          "Compare EC2, Lambda, S3, and containerized workloads with Docker fundamentals.",
        practicalExercise:
          "Package a Python AI endpoint in a clean multi-stage Dockerfile and test locally.",
        topicGroups: [
          {
            topicTitle: "AWS Core Services",
            subtopics: ["EC2", "S3", "Lambda", "Object storage"],
          },
          {
            topicTitle: "Containers & Compute Choice",
            subtopics: [
              "Containers",
              "Docker fundamentals",
              "Compute selection",
              "Deployment architecture",
            ],
          },
        ],
      },
      {
        date: "2027-04-21",
        dayLabel: "Wednesday, Apr 21, 2027",
        title: "AWS AI services",
        technology: "AWS / Azure",
        description:
          "Invoke foundation models including Claude through Amazon Bedrock with proper IAM permissions.",
        practicalExercise:
          "Write a clean Bedrock invocation script with IAM-scoped Claude model access.",
        topicGroups: [
          {
            topicTitle: "Amazon Bedrock",
            subtopics: [
              "Amazon Bedrock",
              "Foundation models",
              "Model invocation",
              "Claude through Bedrock",
            ],
          },
          {
            topicTitle: "Cloud AI Architecture",
            subtopics: ["IAM permissions", "Basic service architecture"],
          },
        ],
      },
      {
        date: "2027-04-22",
        dayLabel: "Thursday, Apr 22, 2027",
        title: "Cloud RAG architecture",
        technology: "AWS / Azure",
        description:
          "Design scalable cloud RAG pipelines combining object storage, managed vector DBs, and security boundaries.",
        practicalExercise:
          "Draw and document a production AWS RAG reference architecture with ingestion and retrieval paths.",
        topicGroups: [
          {
            topicTitle: "Cloud Data & Vector Layer",
            subtopics: [
              "Object storage",
              "Ingestion",
              "Vector databases",
              "Managed databases",
            ],
          },
          {
            topicTitle: "Managed Retrieval & Security",
            subtopics: [
              "Retrieval architecture",
              "AWS knowledge base concepts",
              "Security",
            ],
          },
        ],
      },
      {
        date: "2027-04-23",
        dayLabel: "Friday, Apr 23, 2027",
        title: "Application deployment",
        technology: "Docker & FastAPI",
        priority: "supporting",
        description:
          "Deploy a containerized FastAPI AI service with secrets management, logging, auth, and CI/CD checks.",
        practicalExercise:
          "Containerize a FastAPI RAG/agent endpoint with health checks, structured logs, and CI linting.",
        topicGroups: [
          {
            topicTitle: "FastAPI & Containers",
            subtopics: [
              "FastAPI deployment",
              "Environment variables",
              "Secrets",
              "Docker",
            ],
          },
          {
            topicTitle: "Ops & CI/CD",
            subtopics: [
              "API authentication",
              "Logging",
              "CI/CD fundamentals",
              "Deployment checks",
            ],
          },
        ],
      },
      {
        date: "2027-04-24",
        dayLabel: "Saturday, Apr 24, 2027",
        title: "Azure fundamentals and comparison",
        technology: "AWS / Azure",
        description:
          "Understand Azure AI Foundry, Azure AI Search, identity basics, and AWS-to-Azure service mapping.",
        practicalExercise:
          "Create a side-by-side AWS vs Azure AI architecture mapping sheet.",
        topicGroups: [
          {
            topicTitle: "Azure AI Stack",
            subtopics: [
              "Azure OpenAI/Foundry concepts",
              "Azure AI Search",
              "Deployment options",
            ],
          },
          {
            topicTitle: "Cross-Cloud Mapping",
            subtopics: ["Identity basics", "AWS vs Azure service mapping"],
          },
        ],
      },
    ],
  },
  {
    weekNumber: 17,
    phaseId: "phase-4",
    title: "Capstone, Revision and Certification Readiness",
    focusTechnology: "Capstone",
    rangeLabel: "Apr 26–30",
    startDate: "2027-04-26",
    endDate: "2027-04-30",
    monthKey: "2027-04",
    priority: "very_high",
    targetHours: 7.5,
    sessions: [
      {
        date: "2027-04-26",
        dayLabel: "Monday, Apr 26, 2027",
        title: "Capstone architecture and design",
        technology: "Capstone",
        priority: "very_high",
        description:
          "Finalize requirements, LangGraph orchestration, hybrid RAG, MCP tools, API contracts, and evaluation plan.",
        practicalExercise:
          "Complete the architecture spec and milestone checklist for Agentic Research and Knowledge Assistant.",
        topicGroups: [
          {
            topicTitle: "System Architecture",
            subtopics: [
              "Requirements",
              "System design",
              "Agent workflow",
              "RAG architecture",
              "MCP integration",
            ],
          },
          {
            topicTitle: "Platform & Eval Plan",
            subtopics: [
              "Database",
              "APIs",
              "Security and evaluation plan",
            ],
          },
        ],
      },
      {
        date: "2027-04-27",
        dayLabel: "Tuesday, Apr 27, 2027",
        title: "Capstone implementation: RAG",
        technology: "RAG Engineering",
        priority: "very_high",
        description:
          "Implement multi-format ingestion, chunking, hybrid retrieval, reranking, grounded citations, and retrieval eval.",
        practicalExercise:
          "Build and benchmark the hybrid RAG + reranking module for the capstone.",
        topicGroups: [
          {
            topicTitle: "Ingestion & Hybrid Retrieval",
            subtopics: [
              "Document ingestion",
              "Extraction",
              "Chunking",
              "Embeddings",
              "Hybrid retrieval",
            ],
          },
          {
            topicTitle: "Reranking & Retrieval Eval",
            subtopics: [
              "Reranking",
              "Citations",
              "Retrieval evaluation",
            ],
          },
        ],
      },
      {
        date: "2027-04-28",
        dayLabel: "Wednesday, Apr 28, 2027",
        title: "Capstone implementation: agents",
        technology: "Agentic AI",
        priority: "very_high",
        description:
          "Implement LangGraph orchestration, planning, MCP tools, Agent Skills, memory, subagents, and human approval.",
        practicalExercise:
          "Wire the LangGraph supervisor, MCP tool server, Agent Skills, and HITL interrupt flow.",
        topicGroups: [
          {
            topicTitle: "Orchestration & Tools",
            subtopics: [
              "LangGraph orchestration",
              "Planning",
              "Tools",
              "MCP",
              "Skills",
            ],
          },
          {
            topicTitle: "Memory & Human Control",
            subtopics: [
              "Memory",
              "Subagents",
              "Human-in-the-loop",
              "Persistence",
            ],
          },
        ],
      },
      {
        date: "2027-04-29",
        dayLabel: "Thursday, Apr 29, 2027",
        title: "Capstone evaluation and deployment",
        technology: "RAG Evaluation & AI Evaluation",
        priority: "very_high",
        description:
          "Run RAGAS & agent evaluation suites, security checks, tracing, Docker packaging, and cloud deployment.",
        practicalExercise:
          "Run end-to-end RAG + Agent evaluations, record benchmark scores, and containerize/deploy.",
        topicGroups: [
          {
            topicTitle: "End-to-End Evaluation",
            subtopics: [
              "RAG metrics",
              "Agent task metrics",
              "Tracing",
              "Security tests",
            ],
          },
          {
            topicTitle: "Packaging & Deployment",
            subtopics: [
              "Docker",
              "Cloud deployment",
              "Latency and cost review",
            ],
          },
        ],
      },
      {
        date: "2027-04-30",
        dayLabel: "Friday, Apr 30, 2027",
        title: "Final revision and certification readiness",
        technology: "Claude Certification",
        priority: "supporting",
        description:
          "Consolidate architecture knowledge, practice Claude exam scenarios, review weak areas, and polish GitHub portfolio.",
        practicalExercise:
          "Complete a mock certification assessment, finalize weak-area review, and publish capstone README.",
        topicGroups: [
          {
            topicTitle: "Certification Readiness",
            subtopics: [
              "Review core architecture",
              "Claude exam objectives",
              "Scenario-based questions",
              "Mock assessment",
            ],
          },
          {
            topicTitle: "Portfolio & Closure",
            subtopics: [
              "Weak-area analysis",
              "GitHub README and documentation",
            ],
          },
        ],
      },
    ],
  },
];

export function buildSeedCurriculum(): {
  phases: LearningPhase[];
  weeks: LearningWeek[];
  sessions: CurriculumSession[];
  topics: TopicItem[];
  subtopics: SubtopicItem[];
} {
  const weeks: LearningWeek[] = [];
  const sessions: CurriculumSession[] = [];
  const topics: TopicItem[] = [];
  const subtopics: SubtopicItem[] = [];
  const now = new Date().toISOString();

  let globalOrder = 0;

  for (const w of RAW_WEEKS) {
    weeks.push({
      id: `week-${w.weekNumber}`,
      weekNumber: w.weekNumber,
      phaseId: w.phaseId,
      title: w.title,
      focusTechnology: w.focusTechnology,
      rangeLabel: w.rangeLabel,
      startDate: w.startDate,
      endDate: w.endDate,
      monthKey: w.monthKey,
      priority: w.priority,
      targetHours: w.targetHours,
    });

    w.sessions.forEach((s, dayIdx) => {
      const sessionId = `session-w${w.weekNumber}-d${dayIdx + 1}`;
      const priority =
        s.priority ?? TECHNOLOGY_PRIORITY_MAP[s.technology] ?? w.priority;

      sessions.push({
        id: sessionId,
        weekNumber: w.weekNumber,
        phaseId: w.phaseId,
        date: s.date,
        dayLabel: s.dayLabel,
        title: s.title,
        description: s.description,
        technology: s.technology,
        priority,
        estimatedMinutes: s.estimatedMinutes ?? 90,
        practicalExercise: s.practicalExercise,
        status: "pending",
        completedAt: null,
        notes: "",
        resourceLinks: [],
        isOfficial: true,
        archived: false,
        orderIndex: globalOrder++,
        updatedAt: now,
      });

      s.topicGroups.forEach((tg, topicIdx) => {
        const topicId = `${sessionId}-t${topicIdx + 1}`;
        topics.push({
          id: topicId,
          sessionId,
          title: tg.topicTitle,
          orderIndex: topicIdx,
          archived: false,
        });

        tg.subtopics.forEach((subTitle, subIdx) => {
          subtopics.push({
            id: `${topicId}-s${subIdx + 1}`,
            sessionId,
            topicId,
            title: subTitle,
            completed: false,
            understanding: "not_understood",
            orderIndex: subIdx,
            archived: false,
          });
        });
      });
    });
  }

  return {
    phases: SEED_PHASES,
    weeks,
    sessions,
    topics,
    subtopics,
  };
}

export function buildSeedCapstone(): {
  projects: Project[];
  milestones: ProjectMilestone[];
} {
  const now = new Date().toISOString();
  const projectId = "project-capstone-research-assistant";
  const milestoneTitles = [
    "Requirements",
    "Architecture",
    "RAG implementation",
    "Retrieval optimization",
    "Agent implementation",
    "Tool integration",
    "MCP integration",
    "Memory",
    "Evaluation",
    "Security",
    "Deployment",
    "Documentation",
  ];

  return {
    projects: [
      {
        id: projectId,
        title: "Agentic Research and Knowledge Assistant",
        description:
          "Multi-agent application ingesting user documents, retrieving evidence via hybrid RAG and reranking, planning multi-step research with LangGraph orchestration, delegating to specialist agents, accessing external tools via MCP and Agent Skills, enforcing memory & human approval, and evaluating retrieval and agent task quality.",
        status: "planned",
        techStack: [
          "Python",
          "FastAPI",
          "LangChain",
          "LangGraph",
          "Hybrid RAG",
          "MCP",
          "Agent Skills",
          "FAISS / Chroma",
          "RAGAS",
          "LangSmith",
          "Docker",
          "AWS",
        ],
        repoUrl: "",
        deployUrl: "",
        notes:
          "Primary orchestration: LangGraph. DeepAgents may be explored as an optional extension.",
        isCapstone: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
    milestones: milestoneTitles.map((title, idx) => ({
      id: `${projectId}-m${idx + 1}`,
      projectId,
      title,
      completed: false,
      notes: "",
      orderIndex: idx,
      completedAt: null,
    })),
  };
}

export function buildSeedCertification(): {
  profile: CertProfile;
  domains: CertDomain[];
} {
  const now = new Date().toISOString();
  return {
    profile: {
      id: "cert-profile-main",
      examTitle: "Claude Certified Architect – Foundations",
      targetDate: "2027-04-30",
      actualDate: null,
      examResult: "",
      readinessStatus: "not_started",
      passingScore: 720,
      generalNotes:
        "Syllabus weights and exam objectives are editable—verify against the latest Anthropic official exam guide before scheduling.",
      updatedAt: now,
    },
    domains: [
      {
        id: "cert-domain-1",
        domainNumber: 1,
        title: "Agentic Architecture and Orchestration",
        description:
          "Agent loops, planning patterns, multi-agent delegation, state management, human-in-the-loop checkpoints, and reliability.",
        weightPercentage: 25,
        readinessStatus: "not_started",
        notes: "",
        tasks: [
          {
            id: "cd1-t1",
            title: "Design deterministic workflow vs autonomous agent boundaries",
            completed: false,
          },
          {
            id: "cd1-t2",
            title: "Implement multi-agent supervisor & handoff patterns in LangGraph",
            completed: false,
          },
          {
            id: "cd1-t3",
            title: "Configure interrupts, state inspection, and recovery paths",
            completed: false,
          },
        ],
        resources: [],
        updatedAt: now,
      },
      {
        id: "cert-domain-2",
        domainNumber: 2,
        title: "Tool Design and MCP Integration",
        description:
          "Unambiguous tool schemas, input validation, error propagation, MCP server/client architecture, and permission boundaries.",
        weightPercentage: 20,
        readinessStatus: "not_started",
        notes: "",
        tasks: [
          {
            id: "cd2-t1",
            title: "Author clear tool descriptions and strict JSON/Pydantic schemas",
            completed: false,
          },
          {
            id: "cd2-t2",
            title: "Build MCP server exposing tools, resources, and prompts",
            completed: false,
          },
          {
            id: "cd2-t3",
            title: "Audit least-privilege permissions and tool abuse mitigations",
            completed: false,
          },
        ],
        resources: [],
        updatedAt: now,
      },
      {
        id: "cert-domain-3",
        domainNumber: 3,
        title: "Claude Code Configuration and Workflows",
        description:
          "CLAUDE.md project context, custom slash commands, Agent Skills (SKILL.md), hooks, and verification workflows.",
        weightPercentage: 15,
        readinessStatus: "not_started",
        notes: "",
        tasks: [
          {
            id: "cd3-t1",
            title: "Structure project instructions and reusable SKILL.md modules",
            completed: false,
          },
          {
            id: "cd3-t2",
            title: "Configure safe tool permissions and verification checks",
            completed: false,
          },
        ],
        resources: [],
        updatedAt: now,
      },
      {
        id: "cert-domain-4",
        domainNumber: 4,
        title: "Prompt Engineering and Structured Output",
        description:
          "System prompts, XML/delimiter structuring, few-shot calibration, structured JSON extraction, and prompt evaluation.",
        weightPercentage: 20,
        readinessStatus: "not_started",
        notes: "",
        tasks: [
          {
            id: "cd4-t1",
            title: "Practice Messages API system instructions and structured outputs",
            completed: false,
          },
          {
            id: "cd4-t2",
            title: "Build regression test cases for prompt changes and edge inputs",
            completed: false,
          },
        ],
        resources: [],
        updatedAt: now,
      },
      {
        id: "cert-domain-5",
        domainNumber: 5,
        title: "Context Management and Reliability",
        description:
          "Context window budgeting, RAG grounding, compaction/summarization, hallucination prevention, and evaluation metrics.",
        weightPercentage: 20,
        readinessStatus: "not_started",
        notes: "",
        tasks: [
          {
            id: "cd5-t1",
            title: "Manage long-horizon context with retrieval and summarization",
            completed: false,
          },
          {
            id: "cd5-t2",
            title: "Evaluate faithfulness, latency, and cost trade-offs",
            completed: false,
          },
        ],
        resources: [],
        updatedAt: now,
      },
    ],
  };
}

export function buildSeedAchievements(): Achievement[] {
  return [
    {
      id: "ach-1",
      badgeKey: "first_session",
      title: "First Study Session",
      description: "Complete your first official study session.",
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: "ach-2",
      badgeKey: "first_10_sessions",
      title: "First 10 Sessions",
      description: "Complete 10 official curriculum study sessions.",
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: "ach-3",
      badgeKey: "python_foundation",
      title: "Python Foundation Completed",
      description: "Complete all Week 1 & Week 2 Python sessions.",
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: "ach-4",
      badgeKey: "llm_fundamentals",
      title: "LLM Fundamentals Completed",
      description: "Complete all Week 3 & Week 4 LLM & Prompting sessions.",
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: "ach-5",
      badgeKey: "first_rag_app",
      title: "First RAG Application",
      description: "Complete all Week 6 RAG Fundamentals sessions.",
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: "ach-6",
      badgeKey: "advanced_rag",
      title: "Advanced RAG Completed",
      description: "Complete all Week 7 Advanced RAG sessions.",
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: "ach-7",
      badgeKey: "rag_evaluation",
      title: "RAG Evaluation Completed",
      description: "Complete all Week 8 RAG Evaluation & Observability sessions.",
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: "ach-8",
      badgeKey: "langgraph_completed",
      title: "LangGraph Completed",
      description: "Complete all Week 9 & Week 10 LangGraph sessions.",
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: "ach-9",
      badgeKey: "first_ai_agent",
      title: "First AI Agent",
      description: "Complete all Week 11 Agentic AI Engineering sessions.",
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: "ach-10",
      badgeKey: "mcp_server",
      title: "MCP Server Created",
      description: "Complete all Week 12 MCP sessions.",
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: "ach-11",
      badgeKey: "first_ai_deployed",
      title: "First AI Application Deployed",
      description: "Complete all Week 16 AWS, Azure & Deployment sessions.",
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: "ach-12",
      badgeKey: "capstone_completed",
      title: "Capstone Completed",
      description: "Complete Week 17 or finish all Capstone milestones.",
      unlocked: false,
      unlockedAt: null,
    },
  ];
}

export function buildDefaultPreferences(): UserPreferences {
  return {
    id: "prefs-default",
    theme: "dark",
    dailyGoalMinutes: 90,
    weeklyGoalHours: 9,
    startDate: "2027-01-04",
    endDate: "2027-04-30",
    timezone: "Asia/Kolkata",
    restDay: "Sunday",
    activeDayMinMinutes: 30,
    reminderEnabled: true,
    reminderTime: "19:30",
    targetRole: "Junior Applied AI Engineer / Generative AI Engineer",
    autoCloudSync: true,
    schemaVersion: 1,
    updatedAt: "2027-01-04T00:00:00.000Z",
  };
}
