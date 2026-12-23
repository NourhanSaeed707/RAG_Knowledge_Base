//The purpose of this file is to answer the user's question using information stored in our vector store.

import { getVectoreStore } from "./store";

export type KBSource = {
  source: string;
  chunkId: number;
};
export type KBAskResult = {
  answer: string;
  sources: KBSource[];
  confidence: number; // 0 - 1
};

export async function askKB(query: string, k = 4): Promise<KBAskResult> {
  const validateCurrentQuery = (query ?? "").trim();
  if (!validateCurrentQuery) {
    throw new Error("Query is empty! Please try again");
  }
  const store = getVectoreStore();
  const embedQuery = await store.embeddings.embedQuery(validateCurrentQuery);
  //pairs looks like this below
  //[
  // [Document {pagecontent, metadat}], [Document {pagecontent, metadata}]
  //]
  const pairs = await store.similaritySearchVectorWithScore(embedQuery, k);
  const scores = pairs.map(([_, score]) => Number(score) || 0);
}
