import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText } from "ai";
import { retrieveRelevantChunks, buildContextPrompt } from "@/lib/rag";

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? process.env.GEMINI_API_KEY,
});

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const lastUserMessage = messages
    .filter((m: { role: string }) => m.role === "user")
    .at(-1)?.content as string | undefined;

  let systemPrompt =
    "You are a helpful assistant. Answer questions clearly and concisely.";

  if (lastUserMessage) {
    const chunks = await retrieveRelevantChunks(lastUserMessage);
    const contextPrompt = buildContextPrompt(chunks);
    if (contextPrompt) {
      systemPrompt = contextPrompt;
    }
  }

  const result = streamText({
    model: google("gemini-2.5-flash"),
    system: systemPrompt,
    messages,
  });

  return result.toDataStreamResponse();
}
