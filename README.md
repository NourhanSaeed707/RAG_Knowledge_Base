# 🤖 Light RAG – Knowledge Base & AI Search Agent

A lightweight Retrieval-Augmented Generation (RAG) application built with **TypeScript, Node.js, Express, LangChain, and Next.js**.

The project allows users to ingest their own documents, convert their content into vector embeddings, store them in a vector database, and ask questions that are answered using the most relevant retrieved information.

It also includes an AI-powered search agent that can determine whether a query requires web search or can be answered directly.

## ✨ Features

### 1. Knowledge Base (RAG)

- **Document Ingestion:** Add custom text or Markdown content to the knowledge base.
- **Text Chunking:** Split documents into smaller chunks with overlapping content to preserve context.
- **Embeddings Generation:** Convert document chunks and user queries into vector embeddings.
- **Vector Similarity Search:** Retrieve the most relevant document chunks based on semantic similarity.
- **Context-Aware Answers:** Use an LLM to generate answers based only on the retrieved context.
- **Source Tracking:** Return the original document name and chunk ID associated with retrieved information.
- **Confidence Score:** Calculate an aggregate score from the vector similarity search results.
- **Multiple Embedding Providers:** Support for Google Gemini and OpenAI embeddings.

### 2. AI Search Agent

- Intelligent query routing to determine whether a query requires web search or direct answering.
- Web search integration using Tavily.
- URL content extraction and summarization.
- LLM-powered response generation.
- Structured output validation using Zod.
- Support for multiple LLM providers.

### 3. Frontend

- Add documents to the knowledge base.
- Ask questions about ingested content.
- Configure the number of retrieved chunks (Top K).
- Display generated answers and their sources.
- Measure query execution time.
- Display ingestion and query errors.

---

## 🏗️ Architecture

The project consists of two main components:

1. **Knowledge Base (RAG):** Handles document ingestion, embeddings, vector storage, retrieval, and answer generation.
2. **AI Search Agent:** Handles query analysis, routing, web searching, and response generation.

### RAG Workflow

```text
              DOCUMENT INGESTION
                      |
                      v
               Original Text
                      |
                      v
                Text Chunking
                      |
                      v
              Generate Embeddings
                      |
                      v
                 Vector Store
                      |
                      |
              USER ASKS QUESTION
                      |
                      v
             Generate Query Embedding
                      |
                      v
             Similarity Search (Top K)
                      |
                      v
             Retrieve Relevant Chunks
                      |
                      v
                Build Context
                      |
                      v
               LLM + Context
                      |
                      v
              Generated Answer
                      |
                      v
             Answer + Sources
```

### How RAG Works

**1. Document Ingestion**

Users submit text through the frontend. The backend processes the content and splits it into smaller chunks.

**2. Text Chunking**

Documents are divided into chunks using the following configuration:

| Configuration | Value |
|---|---:|
| Chunk Size | 1000 characters |
| Chunk Overlap | 150 characters |
| Step Size | 850 characters |

Chunk overlap helps preserve context between consecutive chunks.

**3. Embeddings Generation**

Each chunk is converted into a numerical vector (embedding) representing its semantic meaning.

Supported embedding models:

- Google: `gemini-embedding-001`
- OpenAI: `text-embedding-3-small`

**4. Vector Storage**

The generated embeddings and their corresponding document metadata are stored in LangChain's `MemoryVectorStore`.

Metadata includes:
- Original document source.
- Chunk ID.

**5. Query Retrieval**

When a user asks a question:

- The question is converted into an embedding.
- Similarity search compares the query embedding with stored document embeddings.
- The most relevant chunks are retrieved based on the Top K parameter.

**6. Answer Generation**

The retrieved chunks are combined into a context and passed to the LLM.

The LLM is instructed to:
- Answer using only the provided context.
- Avoid fabricating information or sources.
- Clearly state when the answer is unavailable in the retrieved context.
- Generate concise answers.

**7. Response**

The API returns:

- Generated answer.
- Retrieved document sources.
- Chunk IDs.
- Confidence score.

---

## 🛠️ Tech Stack

### Backend

- Node.js
- TypeScript
- Express.js
- LangChain
- Google Generative AI
- OpenAI
- Zod
- Tavily Search API

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Shadcn UI

### AI & RAG Concepts

- Retrieval-Augmented Generation (RAG)
- Large Language Models (LLMs)
- Text Embeddings
- Vector Similarity Search
- Semantic Search
- Text Chunking & Overlapping
- Context Injection
- AI Agent Routing
- Structured Output Validation

---

## 📂 Project Structure

```text
project/
│
├── backend/
│   └── src/
│       ├── light_rag_kb/
│       │   ├── ask.ts
│       │   ├── chunks.ts
│       │   ├── ingest.ts
│       │   └── store.ts
│       │
│       ├── routes/
│       │   ├── light_rag_kb.ts
│       │   └── search_lcel.ts
│       │
│       ├── search_tool/
│       │   └── searchChain.ts
│       │
│       ├── shared/
│       │   └── models.ts
│       │
│       └── server.ts
│
└── frontend/
    └── src/
        └── ...
```

---

## ⚙️ Environment Variables

Create a `.env` file in the backend directory.

```env
PORT=5174
ALLOWED_ORIGIN=http://localhost:3000

# LLM Provider
MODEL_PROVIDER=gemini

# RAG Embedding Provider
RAG_MODEL_PROVIDER=gemini

# Google Gemini
GOOGLE_API_KEY=your_google_api_key

# OpenAI
OPENAI_API_KEY=your_openai_api_key

# Tavily Web Search
TAVILY_API_KEY=your_tavily_api_key
```

**Note:** Configure the API keys for the providers you intend to use. The RAG embedding provider and the chat model provider are configured separately.

---

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Google Gemini API key and/or OpenAI API key.
- Tavily API key (for web search functionality).

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd YOUR_PROJECT_NAME
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create your `.env` file and configure the required environment variables.

Start the backend:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5174
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Configure your frontend API URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:5174
```

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🔌 API Endpoints

### Knowledge Base

| Method | Endpoint | Description |
|---|---|---|
| POST | `/kb/ingest` | Add text to the knowledge base |
| POST | `/kb/ask` | Ask questions about ingested documents |
| POST | `/kb/reset` | Reset the in-memory vector store |

### 1. Ingest Documents

**POST** `/kb/ingest`

Request:

```json
{
  "text": "Your document content goes here...",
  "source": "company-policy.md"
}
```

Response:

```json
{
  "ok": true,
  "docCount": 1,
  "chunkCount": 3,
  "source": "company-policy.md"
}
```

### 2. Ask Questions

**POST** `/kb/ask`

Request:

```json
{
  "query": "What is the company's remote work policy?",
  "k": 2
}
```

Response:

```json
{
  "answer": "Employees can work remotely according to the company policy...",
  "sources": [
    {
      "source": "company-policy.md",
      "chunkId": 0
    }
  ],
  "confidence": 0.87
}
```

### 3. Reset Knowledge Base

**POST** `/kb/reset`

Response:

```json
{
  "ok": true,
  "cleared": true
}
```

---

## 🧠 Key Technical Decisions

| Concept | Implementation |
|---|---|
| Chunking | Fixed-size chunks with overlap |
| Chunk Size | 1000 characters |
| Chunk Overlap | 150 characters |
| Embeddings | Gemini / OpenAI |
| Vector Database | LangChain MemoryVectorStore |
| Retrieval | Similarity Search |
| Retrieval Limit | Configurable Top K |
| Answer Generation | LLM with retrieved context |
| Validation | Zod |
| Source Tracking | Document metadata |

---

## ⚠️ Current Limitations

- The vector store uses in-memory storage, so ingested documents are lost when the backend process restarts.
- Documents are currently ingested as text rather than uploaded PDF or Word files.
- The confidence score is based on the average similarity-search score and should not be interpreted as a calibrated probability that the answer is correct.
- Retrieval quality depends on chunk size, overlap, embedding models, and the relevance of the stored documents.

---

## 🎯 Project Goals

This project was built to explore and implement practical Generative AI concepts, including:

- Building a Retrieval-Augmented Generation pipeline from scratch.
- Understanding how embeddings represent semantic meaning.
- Implementing vector similarity search.
- Connecting LLMs with external knowledge.
- Building AI agents with intelligent routing.
- Designing structured and validated AI responses.

---

**Built with TypeScript, LangChain, and Generative AI.**
<img width="1646" height="960" alt="RAG-start-proj" src="https://github.com/user-attachments/assets/f521dc3b-135c-44d4-aa58-70bda10e326e" />

<img width="1767" height="977" alt="RAG-RUN" src="https://github.com/user-attachments/assets/70a42a6b-4f5c-4269-82f2-883e202f3a99" />

