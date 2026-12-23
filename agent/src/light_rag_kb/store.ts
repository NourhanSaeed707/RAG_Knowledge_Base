//This file is responsible for creating and managing the Vectore store where we save our document chunks and their embeddings.
import { TaskType } from "@google/generative-ai";
import { Document } from "@langchain/core/documents";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { OpenAIEmbeddings } from "@langchain/openai";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";

type Provider = "openai" | "google";

function getProvider(): Provider {
  const getCurrentProvider = (
    process.env.RAG_MODEL_PROVIDER ?? "gemini"
  ).toLowerCase();
  return getCurrentProvider === "gemini" ? "google" : "openai";
}

function makeOpenAiEmbeddings() {
  const key = process.env.OPENAI_API_KEY ?? "";
  if (!key) {
    throw new Error("OpenAi api key is missing.");
  }
  return new OpenAIEmbeddings({
    apiKey: key,
    model: "text-embedding-3-small",
  });
}

function makeGoogleEmbeddings() {
  const key = process.env.GOOGLE_API_KEY ?? "";
  if (!key) {
    throw new Error("Google api key is missing.");
  }
  return new GoogleRagEmbeddings(key);
}

class GoogleRagEmbeddings extends GoogleGenerativeAIEmbeddings {
  private readonly queryEmbeddings: GoogleGenerativeAIEmbeddings;

  constructor(apiKey: string) {
    super({
      apiKey,
      model: "gemini-embedding-001",
      taskType: TaskType.RETRIEVAL_DOCUMENT,
    });
    this.queryEmbeddings = new GoogleGenerativeAIEmbeddings({
      apiKey,
      model: "gemini-embedding-001",
      taskType: TaskType.RETRIEVAL_QUERY,
    });
  }

  override embedQuery(query: string): Promise<number[]> {
    return this.queryEmbeddings.embedQuery(query);
  }
}

function makeEmbeddings(provider: Provider) {
  return provider === "google"
    ? makeGoogleEmbeddings()
    : makeOpenAiEmbeddings();
}

//Vectore store
let store: MemoryVectorStore | null = null;
let currentSetProvider: Provider | null = null;

export function getVectoreStore(): MemoryVectorStore {
  const provider = getProvider();
  if (store && currentSetProvider === provider) {
    return store;
  }
  store = new MemoryVectorStore(makeEmbeddings(provider));
  currentSetProvider = provider;
  return store;
}

export async function addChunks(docs: Document[]): Promise<number> {
  if (!Array.isArray(docs) || docs.length === 0) return 0;
  const store = getVectoreStore();
  const vectors = await store.embeddings.embedDocuments(
    docs.map((doc) => doc.pageContent),
  );
  const dimensions = vectors[0]?.length;
  if (
    vectors.length !== docs.length ||
    !dimensions ||
    vectors.some(
      (vector) =>
        vector.length !== dimensions ||
        vector.some((value) => !Number.isFinite(value)),
    )
  ) {
    throw new Error("Embedding generation returned invalid vectors.");
  }
  await store.addVectors(vectors, docs);
  return docs.length;
}

export function resetStore() {
  store = null;
  currentSetProvider = null;
}
