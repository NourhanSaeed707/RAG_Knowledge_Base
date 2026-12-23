//The purpose of this file is to answer the user's question using information stored in our vector store.

export type KBSource= {
    source: string;
    chunkId: number;
}
export type KBAskResult = {
    answer: string;
    sources: KBSource[];
    confidence: number // 0 - 1
}