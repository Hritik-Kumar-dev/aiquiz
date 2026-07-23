export function getGeminiApiKey(): string | null {
  return (
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ??
    process.env.GEMINI_API_KEY ??
    null
  )
}

export function getGeminiModelId(): string {
  return process.env.GOOGLE_GENERATIVE_AI_MODEL ?? "gemini-3.6-flash"
}
