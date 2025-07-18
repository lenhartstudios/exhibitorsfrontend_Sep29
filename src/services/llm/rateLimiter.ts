/**
 * Rate limiter and retry logic for LLM API calls
 */

export interface RateLimitConfig {
  maxRetries?: number;
  baseDelay?: number;
  maxDelay?: number;
  backoffMultiplier?: number;
  jitterFactor?: number;
}

export interface RetryContext {
  attempt: number;
  lastError: Error;
  totalDelay: number;
}

/**
 * Rate limiter class that handles API rate limits with exponential backoff
 */
export class RateLimiter {
  private config: Required<RateLimitConfig>;
  private requestQueue: Array<() => Promise<any>> = [];
  private isProcessing = false;
  private lastRequestTime = 0;
  private minRequestInterval = 1000; // Minimum 1 second between requests

  constructor(config: RateLimitConfig = {}) {
    this.config = {
      maxRetries: config.maxRetries ?? 3,
      baseDelay: config.baseDelay ?? 1000,
      maxDelay: config.maxDelay ?? 60000,
      backoffMultiplier: config.backoffMultiplier ?? 2,
      jitterFactor: config.jitterFactor ?? 0.1
    };
  }

  /**
   * Execute a function with rate limiting and retry logic
   */
  async execute<T>(fn: () => Promise<T>, context?: string): Promise<T> {
    return new Promise((resolve, reject) => {
      this.requestQueue.push(async () => {
        try {
          const result = await this.executeWithRetry(fn, context);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      });

      this.processQueue();
    });
  }

  /**
   * Execute function with retry logic
   */
  private async executeWithRetry<T>(fn: () => Promise<T>, context?: string): Promise<T> {
    let lastError: Error;
    let totalDelay = 0;

    for (let attempt = 0; attempt <= this.config.maxRetries; attempt++) {
      try {
        // Wait for minimum interval between requests
        await this.waitForInterval();
        
        console.log(`Rate Limiter: Executing request (attempt ${attempt + 1}/${this.config.maxRetries + 1})${context ? ` for ${context}` : ''}`);
        
        const result = await fn();
        
        if (attempt > 0) {
          console.log(`Rate Limiter: Request succeeded after ${attempt} retries${context ? ` for ${context}` : ''}`);
        }
        
        return result;
      } catch (error) {
        lastError = error;
        
        console.warn(`Rate Limiter: Request failed (attempt ${attempt + 1}/${this.config.maxRetries + 1})${context ? ` for ${context}` : ''}:`, error.message);
        
        // Check if this is a rate limit error
        const isRateLimitError = this.isRateLimitError(error);
        const isQuotaError = this.isQuotaError(error);
        
        if (isQuotaError) {
          throw new Error(`API quota exceeded. Please check your billing and usage limits. Original error: ${error.message}`);
        }
        
        // If it's not a rate limit error and not the last attempt, don't retry
        if (!isRateLimitError && attempt < this.config.maxRetries) {
          console.log(`Rate Limiter: Non-rate-limit error, skipping retry${context ? ` for ${context}` : ''}`);
          throw error;
        }
        
        // If this is the last attempt, throw the error
        if (attempt === this.config.maxRetries) {
          throw new Error(`Request failed after ${this.config.maxRetries + 1} attempts. Last error: ${error.message}`);
        }
        
        // Calculate delay for next attempt
        const delay = this.calculateDelay(attempt, error);
        totalDelay += delay;
        
        console.log(`Rate Limiter: Waiting ${delay}ms before retry${context ? ` for ${context}` : ''} (total delay: ${totalDelay}ms)`);
        
        await this.sleep(delay);
      }
    }

    throw lastError;
  }

  /**
   * Process the request queue sequentially
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.requestQueue.length === 0) {
      return;
    }

    this.isProcessing = true;

    while (this.requestQueue.length > 0) {
      const request = this.requestQueue.shift();
      if (request) {
        try {
          await request();
        } catch (error) {
          console.error('Rate Limiter: Queue processing error:', error);
        }
      }
    }

    this.isProcessing = false;
  }

  /**
   * Wait for minimum interval between requests
   */
  private async waitForInterval(): Promise<void> {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    
    if (timeSinceLastRequest < this.minRequestInterval) {
      const waitTime = this.minRequestInterval - timeSinceLastRequest;
      console.log(`Rate Limiter: Waiting ${waitTime}ms for request interval`);
      await this.sleep(waitTime);
    }
    
    this.lastRequestTime = Date.now();
  }

  /**
   * Calculate delay for retry with exponential backoff and jitter
   */
  private calculateDelay(attempt: number, error: Error): number {
    // Extract suggested delay from rate limit error if available
    const suggestedDelay = this.extractRetryAfter(error);
    if (suggestedDelay) {
      return Math.min(suggestedDelay, this.config.maxDelay);
    }

    // Calculate exponential backoff
    const exponentialDelay = this.config.baseDelay * Math.pow(this.config.backoffMultiplier, attempt);
    
    // Add jitter to prevent thundering herd
    const jitter = exponentialDelay * this.config.jitterFactor * Math.random();
    
    const totalDelay = exponentialDelay + jitter;
    
    return Math.min(totalDelay, this.config.maxDelay);
  }

  /**
   * Check if error is a rate limit error
   */
  private isRateLimitError(error: Error): boolean {
    const message = error.message.toLowerCase();
    return (
      message.includes('rate limit') ||
      message.includes('429') ||
      message.includes('too many requests') ||
      message.includes('requests per min') ||
      message.includes('rpm')
    );
  }

  /**
   * Check if error is a quota exceeded error
   */
  private isQuotaError(error: Error): boolean {
    const message = error.message.toLowerCase();
    return (
      message.includes('quota') ||
      message.includes('billing') ||
      message.includes('exceeded your current quota') ||
      message.includes('insufficient_quota')
    );
  }

  /**
   * Extract retry-after delay from error message
   */
  private extractRetryAfter(error: Error): number | null {
    const message = error.message;
    
    // Look for "try again in Xs" pattern
    const tryAgainMatch = message.match(/try again in (\d+)s/i);
    if (tryAgainMatch) {
      return parseInt(tryAgainMatch[1]) * 1000; // Convert to milliseconds
    }
    
    // Look for "retry-after" header value in error message
    const retryAfterMatch = message.match(/retry-after[:\s]+(\d+)/i);
    if (retryAfterMatch) {
      return parseInt(retryAfterMatch[1]) * 1000; // Convert to milliseconds
    }
    
    return null;
  }

  /**
   * Sleep for specified milliseconds
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Update rate limiter configuration
   */
  updateConfig(newConfig: Partial<RateLimitConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Get current configuration
   */
  getConfig(): Required<RateLimitConfig> {
    return { ...this.config };
  }

  /**
   * Get queue status
   */
  getStatus(): { queueLength: number; isProcessing: boolean; lastRequestTime: number } {
    return {
      queueLength: this.requestQueue.length,
      isProcessing: this.isProcessing,
      lastRequestTime: this.lastRequestTime
    };
  }
}

// Create default rate limiter instance
export const defaultRateLimiter = new RateLimiter({
  maxRetries: 3,
  baseDelay: 2000, // Start with 2 seconds
  maxDelay: 60000, // Max 1 minute
  backoffMultiplier: 2,
  jitterFactor: 0.1
});