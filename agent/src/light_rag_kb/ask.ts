//The purpose of this file is to answer the user's question using information stored in our vector store.
//The file searches for the most relevant information in our stored docouments so we can use it to answer the user's question.

// This function gives us access to the Vector Store where we previously stored our chunks and embeddings.
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getChatModel } from "../shared/models";
import { getVectoreStore } from "./store";

export type KBSource = {
  source: string; //The name of the original document.
  chunkId: number; //The ID of the chunk that contains the information.
};
//This defines the structure of the final result returned by our function.
export type KBAskResult = {
  answer: string;
  sources: KBSource[];
  confidence: number; // 0 - 1
};

//This function receives the chunks we retrieved from the Vector Store.
//text: The actual text inside the chunk.
//meta: Additional information, such as the document name and chunk ID.
function buildContext(chunks: { text: string; meta: any }[]) {
  return chunks
    .map(({ text, meta }, i) =>
      [
        `[#${i + 1}] ${String(meta?.source ?? "unknown")} #${String(
          meta?.chunkId ?? "?",
        )}`,
        text ?? "Empty text",
      ].join("\n"),
    )
    .join("\n\n---\n\n");
}

async function buildFinalAnswerFromLLM(query: string, context: string) {
  const model = getChatModel({ temperature: 0.2 });

  const res = await model.invoke([
    new SystemMessage(
      [
        "You are a helpful assistant that answers only using the provided context.",
        "If the answer is not found in the current context, say so briefly",
        "Be concise (4 - 5 sentences), neutral, and avoid any marketing info.",
        "Do not fabricate sources or cite anything that is not in the context",
      ].join("\n"),
    ),

    new HumanMessage(
      [
        `Question:\n${query}`,
        "",
        "Context: (quoted chunks) ->",
        context || "no relevant context",
      ].join("\n"),
    ),
  ]);

  const finalRes =
    typeof res.content === "string" ? res.content : String(res.content);

  return finalRes.trim().slice(0, 1500);
}

function buildConfidence(scores: number[]): number {
  if (!scores.length) return 0;
  const clamped = scores.map((score) => Math.max(0, Math.min(1, score))); // 0.5
  const avg = clamped.reduce((a, b) => a + b, 0);

  return Math.round(avg * 100) / 100; // -> 2 decimal places
}

//query: the user's question
//k = 4 0 -> the number of similar chunks we want to retrieve. By default we retrieve 4 chunks.
// k = 4 give me the most relevant that most matched vectors matches  the user's question
export async function askKB(query: string, k = 4): Promise<KBAskResult> {
  const validateCurrentQuery = (query ?? "").trim();
  if (!validateCurrentQuery) {
    throw new Error("Query is empty! Please try again");
  }
  //get our vector store, Our Vector Store contains the chunks and their embeddings that we stored during the ingestion process.
  const store = getVectoreStore();
  //Convert the question into an embedding
  const embedQuery = await store.embeddings.embedQuery(validateCurrentQuery);
  //pairs looks like this below
  //[ [Document {pagecontent, metadat}], [Document {pagecontent, metadata}] ]
  //Search for similar chunks, embedQuery: The embedding of the user's question., k: How many similar chunks we want.
  const pairs = await store.similaritySearchVectorWithScore(embedQuery, k);
  const chunks = pairs.map(([doc]) => ({
    text: doc.pageContent || "",
    meta: doc.metadata || {},
  }));
  const scores = pairs.map(([_, score]) => Number(score) || 0);
  const context = buildContext(chunks);
  const answer = await buildFinalAnswerFromLLM(validateCurrentQuery, context);
  const sources: KBSource[] = chunks.map((c) => ({
    source: String(c.meta?.source ?? "unknown"),
    chunkId: Number(c.meta?.chunkId) ?? 0,
  }));

  const confidence = buildConfidence(scores);
  return {
    answer,
    sources,
    confidence,
  };
}
