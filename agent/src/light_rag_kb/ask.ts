//The purpose of this file is to answer the user's question using information stored in our vector store.
//The file searches for the most relevant information in our stored docouments so we can use it to answer the user's question.

// This function gives us access to the Vector Store where we previously stored our chunks and embeddings.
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
  const scores = pairs.map(([_, score]) => Number(score) || 0);
}
