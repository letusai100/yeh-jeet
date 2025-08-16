import { GoogleGenerativeAI } from "@google/generative-ai"

export function geminiClient() {
  const apiKey = process.env.GEMINI_API_KEY!
  return new GoogleGenerativeAI(apiKey)
}
