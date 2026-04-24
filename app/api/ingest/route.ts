import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { embedText } from "@/lib/embeddings";
import { z } from "zod";

const IngestSchema = z.object({
  text: z.string().min(1),
  metadata: z.record(z.unknown()).optional().default({}),
  chunkSize: z.number().min(100).max(2000).optional().default(800),
  chunkOverlap: z.number().min(0).max(400).optional().default(100),
});

function chunkText(
  text: string,
  chunkSize: number,
  overlap: number
): string[] {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.slice(start, end).trim());
    if (end === text.length) break;
    start += chunkSize - overlap;
  }

  return chunks.filter((c) => c.length > 0);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, metadata, chunkSize, chunkOverlap } =
      IngestSchema.parse(body);

    const chunks = chunkText(text, chunkSize, chunkOverlap);

    const inserted: number[] = [];

    for (const chunk of chunks) {
      const embedding = await embedText(chunk);
      const embeddingStr = `[${embedding.join(",")}]`;
      const metadataStr = JSON.stringify(metadata);

      const result = await sql`
        INSERT INTO documents (content, embedding, metadata)
        VALUES (${chunk}, ${embeddingStr}::vector, ${metadataStr}::jsonb)
        RETURNING id
      `;
      inserted.push((result[0] as { id: number }).id);
    }

    return NextResponse.json({
      success: true,
      chunksIngested: inserted.length,
      ids: inserted,
    });
  } catch (error) {
    console.error("Ingest error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Ingestion failed" }, { status: 500 });
  }
}
