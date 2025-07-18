/**
 * LLM Service for making API calls to language models
 */
import { RateLimiter, defaultRateLimiter } from './rateLimiter';

export interface LLMConfig {
  apiKey?: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
  provider?: 'openai' | 'anthropic' | 'custom';
  baseUrl?: string;
  rateLimiter?: RateLimiter;
}

export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

/**
 * Generic LLM service that can work with different providers
 */
export class LLMService {
  private config: LLMConfig;
  private rateLimiter: RateLimiter;

  constructor(config: LLMConfig = {}) {
    this.config = {
      provider: 'openai',
      model: 'gpt-3.5-turbo',
      maxTokens: 2000,
      temperature: 0.7,
      baseUrl: 'https://api.openai.com/v1',
      ...config
    };
    
    this.rateLimiter = config.rateLimiter || defaultRateLimiter;

    // Get API key from environment or config
    if (!this.config.apiKey) {
      this.config.apiKey = import.meta.env.VITE_LLM_API_KEY || 
                          import.meta.env.VITE_OPENAI_API_KEY || 
                          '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';
    }
  }

  /**
   * Send a prompt to the LLM and get a response
   * Uses rate limiting and retry logic to handle API limits
   */
  async generateResponse(prompt: string): Promise<LLMResponse> {
    if (!this.config.apiKey) {
      throw new Error('LLM API key is required. Please set VITE_LLM_API_KEY or VITE_OPENAI_API_KEY in your environment variables.');
    }

    console.log('LLM Service: Generating response for prompt:', {
      promptLength: prompt.length,
      model: this.config.model,
      maxTokens: this.config.maxTokens,
      provider: this.config.provider
    });

    // Use rate limiter to execute the API call
    return await this.rateLimiter.execute(async () => {
      try {
        switch (this.config.provider) {
          case 'openai':
            return await this.callOpenAI(prompt);
          case 'anthropic':
            return await this.callAnthropic(prompt);
          default:
            return await this.callCustomAPI(prompt);
        }
      } catch (error) {
        console.error('LLM Service Error:', error);
        throw new Error(`Failed to generate LLM response: ${error.message}`);
      }
    }, `LLM request (${this.config.model})`);
  }

  /**
   * Call OpenAI API
   */
  private async callOpenAI(prompt: string): Promise<LLMResponse> {
    const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.config.model,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(`OpenAI API error: ${response.status} ${response.statusText}${errorData ? ` - ${errorData.error?.message}` : ''}`);
    }

    const data = await response.json();
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('Invalid response format from OpenAI API');
    }

    return {
      content: data.choices[0].message.content,
      usage: data.usage ? {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens,
      } : undefined
    };
  }

  /**
   * Call Anthropic API (Claude)
   */
  private async callAnthropic(prompt: string): Promise<LLMResponse> {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.config.model || 'claude-3-sonnet-20240229',
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(`Anthropic API error: ${response.status} ${response.statusText}${errorData ? ` - ${errorData.error?.message}` : ''}`);
    }

    const data = await response.json();
    
    if (!data.content || !data.content[0] || !data.content[0].text) {
      throw new Error('Invalid response format from Anthropic API');
    }

    return {
      content: data.content[0].text,
      usage: data.usage ? {
        promptTokens: data.usage.input_tokens,
        completionTokens: data.usage.output_tokens,
        totalTokens: data.usage.input_tokens + data.usage.output_tokens,
      } : undefined
    };
  }

  /**
   * Call custom API endpoint
   */
  private async callCustomAPI(prompt: string): Promise<LLMResponse> {
    if (!this.config.baseUrl) {
      throw new Error('Base URL is required for custom API provider');
    }

    const response = await fetch(`${this.config.baseUrl}/generate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        model: this.config.model,
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(`Custom API error: ${response.status} ${response.statusText}${errorData ? ` - ${errorData.message}` : ''}`);
    }

    const data = await response.json();
    
    if (!data.content) {
      throw new Error('Invalid response format from custom API');
    }

    return {
      content: data.content,
      usage: data.usage
    };
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<LLMConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    // Update rate limiter if provided
    if (newConfig.rateLimiter) {
      this.rateLimiter = newConfig.rateLimiter;
    }
  }

  /**
   * Get current configuration (without API key for security)
   */
  getConfig(): Omit<LLMConfig, 'apiKey'> {
    const { apiKey, rateLimiter, ...safeConfig } = this.config;
    return safeConfig;
  }

  /**
   * Test the connection to the LLM service
   */
  async testConnection(): Promise<boolean> {
    try {
      const testResponse = await this.generateResponse('Hello, this is a test message. Please respond with "Connection successful". Keep your response brief.');
      return testResponse.content.toLowerCase().includes('connection successful') || testResponse.content.length > 0;
    } catch (error) {
      console.error('LLM connection test failed:', error);
      return false;
    }
  }
  
  /**
   * Get rate limiter status
   */
  getRateLimiterStatus() {
    return this.rateLimiter.getStatus();
  }
}

// Create default service instance with environment-based configuration
export const defaultLLMService = new LLMService({
  apiKey: import.meta.env.VITE_LLM_API_KEY || 
          import.meta.env.VITE_OPENAI_API_KEY || 
          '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',
  model: import.meta.env.VITE_LLM_MODEL || 'gpt-3.5-turbo',
  maxTokens: parseInt(import.meta.env.VITE_LLM_MAX_TOKENS) || 2000,
  temperature: parseFloat(import.meta.env.VITE_LLM_TEMPERATURE) || 0.7,
  provider: (import.meta.env.VITE_LLM_PROVIDER as 'openai' | 'anthropic' | 'custom') || 'openai',
  baseUrl: import.meta.env.VITE_LLM_BASE_URL || 'https://api.openai.com/v1'
});