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
}
