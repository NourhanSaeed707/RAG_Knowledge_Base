//This file is splitting the documents into smaller chunks.
//Document is simply container(object) that holds two things:
//pageContent: The actual text of your chunk.
//metadata: Extra information about the chunk.After splitting the PDF into chunks, we wrap each chunk inside a Document object.
import { Document } from "@langchain/core/documents";

//Each chunk conatin up to 1000 characters, large enough to contain meaningful explantionm small enough to retrieve specific information
export const CHUNK_SIZE = 1000;
//This means that the next chunk repeats the last 150 characters of the previous chunk.
//why? To avoid losing context when a sentence or idea is divided between two chunks.
export const CHUNK_OVERLAP = 150;

//Step is simply the distance we more forward to find the starting position of the next chunk.
//So step it give us index we need to start from in the next chunk instead of doing this moving forward 10 character(chunk size) and go backward by 3 characters(overlap)
// Step = ChunkSize - Overlap

//text: The original text we want to split.
//source: The name of the original document(for example: "company-policy.pdf").
export function chunkText(text: string, source: string): Document[] {
  const clean = (text ?? "").replace(/\r\n/g, "\n"); //"If you find a Windows line break (\r\n), change it to the other format (\n)."
  //Creates an empty array that will hold all our chunks.
  const docs: Document[] = []; 
  if (!clean.trim()) return docs;//if the text is empty return docs.
  //Calculate the step, here we write 1 to make sure the step is never zero or negative.
  const step = Math.max(1, CHUNK_SIZE - CHUNK_OVERLAP);
  let start = 0;  //The index where the first chunk starts.
  let chunkId = 0; //A unique number identifying each chunk, starting from zero.
  while (start < clean.length) {
    //We calculate where the current chunk should end.
    const end = Math.min(clean.length, start + CHUNK_SIZE);
    //Extract the chunk. extract part of the original text.
    const slice = clean.slice(start, end).trim();
    //Check that the chunk isn't empty. If the extracted chunk contains characters, we store it.
    if (slice.length > 0) {
    //We create a new LangChain Document and push it into our docs array.
      docs.push(
        new Document({
          pageContent: slice,
          metadata: {
            source,
            chunkId,
          },
        }),
      );
      chunkId += 1; //Increment chunkId. It increases by 1.
    }
    start += step; //The next starting position, This is where overlap happens.
  }
  return docs;
}
