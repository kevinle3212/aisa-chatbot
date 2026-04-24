import { sql } from "./db";
import { embedText } from "./embeddings";

export interface DocumentChunk {
  content: string;
  metadata: Record<string, unknown>;
  similarity: number;
}

export async function retrieveRelevantChunks(
  query: string,
  topK = 5
): Promise<DocumentChunk[]> {
  const queryEmbedding = await embedText(query, "RETRIEVAL_QUERY");
  const embeddingStr = `[${queryEmbedding.join(",")}]`;

  const result = await sql`
    SELECT content, metadata, 1 - (embedding <=> ${embeddingStr}::vector) AS similarity
    FROM documents
    ORDER BY embedding <=> ${embeddingStr}::vector
    LIMIT ${topK}
  `;

  return result as DocumentChunk[];
}

export function buildContextPrompt(chunks: DocumentChunk[]): string {
  if (chunks.length === 0) return "";

  const context = chunks
    .map((c, i) => `[${i + 1}] ${c.content}`)
    .join("\n\n");

  return `Use the following context to answer the user's question. If the context doesn't contain relevant information, say so and answer from your general knowledge.\n\nContext:\n${context}`;
}
