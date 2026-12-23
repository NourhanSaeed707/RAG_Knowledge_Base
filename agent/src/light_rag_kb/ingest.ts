import { chunkText } from "./chunks";
import { addChunks } from "./store";

//Take new text -> split it into chunks -> convert chunks inot embeddings -> store them in the vector store.
export type IngestTextInput = {
  text: string;
  source?: string;
};

export async function ingestText(input: IngestTextInput) {
  const raw = (input.text ?? "").trim();
  if (!raw) {
    throw new Error("No file to ingest");
  }
  const source = input.source ?? "pasted-text";
  const docs = chunkText(raw, source);

  const chunkCount = await addChunks(docs);
  return {
    docCount: 1,
    chunkCount,
    source,
  };
}
