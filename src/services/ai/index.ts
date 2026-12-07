import OpenAI from 'openai'
import { AIModel, AIMessage, AICompletionOptions, AICompletionResponse } from '@/types'

class AIService {
  private client: OpenAI
  private defaultModel: string
  private models: Map<string, AIModel> = new Map()

  constructor() {
    this.client = new OpenAI({
      baseURL: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENROUTER_API_KEY,
      defaultHeaders: {
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        'X-Title': process.env.NEXT_PUBLIC_APP_NAME || 'Quantum Code Reviewer',
      },
    })
    this.defaultModel = process.env.DEFAULT_AI_MODEL || 'anthropic/claude-3.5-sonnet'
    this.initializeModels()
  }

  private initializeModels() {
    this.models.set('anthropic/claude-3.5-sonnet', {
      id: 'anthropic/claude-3.5-sonnet',
      name: 'Claude 3.5 Sonnet',
      description: 'Most capable model for complex reasoning and code analysis',
      contextWindow: 200000,
      pricing: { prompt: 3.00, completion: 15.00 },
      capabilities: ['code-analysis', 'reasoning', 'documentation', 'refactoring'],
    })
    this.models.set('anthropic/claude-3-haiku', {
      id: 'anthropic/claude-3-haiku',
      name: 'Claude 3 Haiku',
      description: 'Fast and efficient for quick reviews',
      contextWindow: 200000,
      pricing: { prompt: 0.25, completion: 1.25 },
      capabilities: ['code-review', 'quick-analysis'],
    })
    this.models.set('openai/gpt-4o', {
      id: 'openai/gpt-4o',
      name: 'GPT-4o',
      description: 'OpenAI flagship model for code understanding',
      contextWindow: 128000,
      pricing: { prompt: 5.00, completion: 15.00 },
      capabilities: ['code-analysis', 'documentation', 'refactoring'],
    })
    this.models.set('openai/gpt-4o-mini', {
      id: 'openai/gpt-4o-mini',
      name: 'GPT-4o Mini',
      description: 'Cost-effective model for simpler tasks',
      contextWindow: 128000,
      pricing: { prompt: 0.15, completion: 0.60 },
      capabilities: ['code-review', 'quick-analysis'],
    })
    this.models.set('google/gemini-pro-1.5', {
      id: 'google/gemini-pro-1.5',
      name: 'Gemini 1.5 Pro',
      description: 'Google latest model with large context window',
      contextWindow: 1000000,
      pricing: { prompt: 3.50, completion: 10.50 },
      capabilities: ['large-context', 'code-analysis', 'documentation'],
    })
  }

  getModels(): AIModel[] {
    return Array.from(this.models.values())
  }

  getModel(id: string): AIModel | undefined {
    return this.models.get(id)
  }

  getDefaultModel(): string {
    return this.defaultModel
  }

  async complete(options: AICompletionOptions): Promise<AICompletionResponse> {
    const model = options.model || this.defaultModel
    const temperature = options.temperature ?? 0.3
    const maxTokens = options.maxTokens ?? 8192

    try {
      const completion = await this.client.chat.completions.create({
        model,
        messages: options.messages,
        temperature,
        max_tokens: maxTokens,
        top_p: options.topP ?? 1,
        frequency_penalty: options.frequencyPenalty ?? 0,
        presence_penalty: options.presencePenalty ?? 0,
        stream: options.stream ?? false,
      })

      const choice = completion.choices[0]
      if (!choice?.message?.content) {
        throw new Error('No content in completion response')
      }

      return {
        content: choice.message.content,
        usage: {
          promptTokens: completion.usage?.prompt_tokens ?? 0,
          completionTokens: completion.usage?.completion_tokens ?? 0,
          totalTokens: completion.usage?.total_tokens ?? 0,
        },
        model: completion.model,
        finishReason: choice.finish_reason ?? 'stop',
      }
    } catch (error) {
      console.error('AI completion error:', error)
      throw new Error(`AI completion failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async *streamComplete(options: AICompletionOptions): AsyncGenerator<string, AICompletionResponse, void> {
    const model = options.model || this.defaultModel
    const temperature = options.temperature ?? 0.3
    const maxTokens = options.maxTokens ?? 8192

    try {
      const stream = await this.client.chat.completions.create({
        model,
        messages: options.messages,
        temperature,
        max_tokens: maxTokens,
        top_p: options.topP ?? 1,
        frequency_penalty: options.frequencyPenalty ?? 0,
        presence_penalty: options.presencePenalty ?? 0,
        stream: true,
      })

      let fullContent = ''
      let usage: AICompletionResponse['usage'] = { promptTokens: 0, completionTokens: 0, totalTokens: 0 }
      let finishReason = 'stop'
      let modelName = model

      for await (const chunk of stream) {
        modelName = chunk.model
        const delta = chunk.choices[0]?.delta?.content
        if (delta) {
          fullContent += delta
          yield delta
        }
        if (chunk.choices[0]?.finish_reason) {
          finishReason = chunk.choices[0].finish_reason
        }
        if (chunk.usage) {
          usage = {
            promptTokens: chunk.usage.prompt_tokens,
            completionTokens: chunk.usage.completion_tokens,
            totalTokens: chunk.usage.total_tokens,
          }
        }
      }

      return {
        content: fullContent,
        usage,
        model: modelName,
        finishReason,
      }
    } catch (error) {
      console.error('AI stream completion error:', error)
      throw new Error(`AI stream completion failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  estimateTokens(text: string): number {
    return Math.ceil(text.length / 4)
  }

  calculateCost(modelId: string, promptTokens: number, completionTokens: number): number {
    const model = this.models.get(modelId)
    if (!model) return 0
    const promptCost = (promptTokens / 1_000_000) * model.pricing.prompt
    const completionCost = (completionTokens / 1_000_000) * model.pricing.completion
    return promptCost + completionCost
  }
}

export const aiService = new AIService()
export default aiService