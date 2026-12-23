import { chunkText } from "./chunks";
import { addChunks } from "./store";

//Take new text -> split it into chunks -> convert chunks inot embeddings -> store them in the vector store.
export type IngestTextInput = {
// The actual content we want to store. For example company policy.
  text: string; 
//The name or label of document. For example, "company-policy.md", Why? Because later, when the AI answers a question, we want to know which document the answer came from.
  source?: string;
};

export async function ingestText(input: IngestTextInput) {
  const raw = (input.text ?? "").trim(); //checks the text before processing it.
  if (!raw) {
    throw new Error("No file to ingest");
  }
  const source = input.source ?? "pasted-text";
  const docs = chunkText(raw, source); // chunkText -> function that splits the text into smaller chunks.
  const chunkCount = await addChunks(docs); //addChunks-> function that takes the chunks, converts them inot embeddings, and stores them in the vector store.
  return {
    docCount: 1,
    chunkCount,// Number of chunks stored.
    source,//Name of original document.
  };
}
