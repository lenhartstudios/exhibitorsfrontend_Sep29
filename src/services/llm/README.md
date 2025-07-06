# LLM Service Documentation

This directory contains the LLM (Large Language Model) service implementation for contact enrichment.

## Architecture

### Files Structure

- `llmService.ts` - Core LLM service for making API calls
- `prompts.ts` - Prompt templates and variable management
- `README.md` - This documentation file

### Design Principles

1. **Separation of Concerns**: Prompts are separated from the service logic
2. **Maintainability**: Easy to modify prompts without changing service code
3. **Flexibility**: Support for different LLM providers
4. **Type Safety**: Full TypeScript support with proper interfaces

## Usage

### Basic Usage

```typescript
import { defaultLLMService } from './llmService';
import { RESEARCH_PROMPT, generatePrompt, extractPromptVariables } from './prompts';

// Extract variables from contact data
const variables = extractPromptVariables(contact, userProfile, userCompanyProfile);

// Generate the prompt
const prompt = generatePrompt(RESEARCH_PROMPT, variables);

// Send to LLM
const response = await defaultLLMService.generateResponse(prompt);
```

### Custom Configuration

```typescript
import { LLMService } from './llmService';

const customLLM = new LLMService({
  apiKey: 'your-api-key',
  model: 'gpt-4',
  maxTokens: 3000,
  temperature: 0.5
});
```

## Prompts

### Available Prompts

1. **RESEARCH_PROMPT** - For generating company and contact research
2. **ENHANCED_NOTES_PROMPT** - For creating CEO-focused sales notes

### Prompt Variables

All prompts support these variables:
- `{contactName}` - Contact's full name
- `{contactEmail}` - Contact's email address
- `{contactCompany}` - Company name
- `{contactRole}` - Job title/role
- `{contactProfile}` - Professional profile/bio
- `{contactNotes}` - Additional notes
- `{userProfile}` - User's professional profile
- `{userCompanyProfile}` - User's company description
- `{userCompanyName}` - Extracted company name
- `{userExpertise}` - Extracted expertise areas

### Adding New Prompts

1. Create a new prompt constant in `prompts.ts`
2. Use the same variable format: `{variableName}`
3. Test with the `generatePrompt()` function
4. Document the prompt's purpose and expected output

## LLM Service

### Current Implementation

The service currently uses a mock implementation for demonstration. To integrate with a real LLM provider:

1. Uncomment the API call code in `llmService.ts`
2. Add your API key to the configuration
3. Update the request format for your chosen provider

### Supported Providers

The service is designed to work with:
- OpenAI (GPT-3.5, GPT-4)
- Anthropic (Claude)
- Other REST API-based LLM services

### Error Handling

The service includes comprehensive error handling:
- Network errors
- API rate limits
- Invalid responses
- Token limit exceeded

## Configuration

### Environment Variables

For production use, set these environment variables:
- `VITE_LLM_API_KEY` or `VITE_OPENAI_API_KEY` - Your LLM provider API key
- `VITE_LLM_MODEL` - Model name (optional)
- `VITE_LLM_MAX_TOKENS` - Maximum tokens (optional)
- `VITE_LLM_TEMPERATURE` - Temperature setting (optional)
- `VITE_LLM_PROVIDER` - Provider type: 'openai', 'anthropic', or 'custom' (optional)
- `VITE_LLM_BASE_URL` - Custom API base URL (optional)

### Runtime Configuration

```typescript
// Update service configuration
defaultLLMService.updateConfig({
  apiKey: 'new-api-key',
  model: 'gpt-4',
  maxTokens: 4000
});
```

## Best Practices

1. **Prompt Engineering**: Keep prompts clear and specific
2. **Variable Validation**: Always validate input variables
3. **Error Handling**: Implement fallbacks for API failures
4. **Rate Limiting**: Respect API rate limits
5. **Cost Management**: Monitor token usage and costs
6. **Security**: Never log API keys or sensitive data

## Testing

### Mock Mode

Set `enableRealLLM: false` to use mock responses:

```typescript
await enrichContacts(contacts, userProfile, userCompanyProfile, {
  enableRealLLM: false
});
```

### Prompt Testing

Test prompts independently:

```typescript
const variables = extractPromptVariables(testContact, testUserProfile, testCompanyProfile);
const prompt = generatePrompt(RESEARCH_PROMPT, variables);
console.log(prompt); // Review the generated prompt
```

## Future Enhancements

1. **Streaming Responses**: Support for real-time response streaming
2. **Batch Processing**: Optimize for multiple contacts
3. **Caching**: Cache responses to reduce API calls
4. **Analytics**: Track usage and performance metrics
5. **A/B Testing**: Test different prompt variations