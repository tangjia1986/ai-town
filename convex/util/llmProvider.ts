/**
 * LLM 提供者管理工具 - 简化 LLM 切换和配置
 * LLM Provider Management - Simplifies switching and configuring LLM providers.
 *
 * 此模块封装了 LLM 提供者的配置检查和切换逻辑。
 * This module wraps LLM provider configuration checks and switching logic.
 *
 * 切换 LLM 提供者的步骤 / Steps to switch LLM provider:
 *
 * 1. 切换到 OpenAI:
 *    a. 修改 convex/util/llm.ts 第7行: export const EMBEDDING_DIMENSION = 1536;
 *    b. npx convex env set OPENAI_API_KEY 'sk-...'
 *    c. (可选) npx convex env set OPENAI_CHAT_MODEL 'gpt-4o'
 *    d. npx convex dev --run init
 *
 * 2. 切换到 Together.ai:
 *    a. 修改 convex/util/llm.ts 第7行: export const EMBEDDING_DIMENSION = 768;
 *    b. npx convex env set TOGETHER_API_KEY 'your-key'
 *    c. npx convex dev --run init
 *
 * 3. 切换到 Ollama (默认):
 *    a. 修改 convex/util/llm.ts 第7行: export const EMBEDDING_DIMENSION = 1024;
 *    b. 确保 Ollama 服务运行在 http://127.0.0.1:11434
 *    c. ollama pull llama3 && ollama pull mxbai-embed-large
 *    d. npx convex dev --run init
 *
 * 4. 切换到自定义 API (兼容 OpenAI 格式):
 *    a. 设置 EMBEDDING_DIMENSION 为对应值
 *    b. npx convex env set LLM_API_URL 'https://your-api.com'
 *    c. npx convex env set LLM_API_KEY 'your-key'
 *    d. npx convex env set LLM_MODEL 'model-name'
 *    e. npx convex env set LLM_EMBEDDING_MODEL 'embedding-model-name'
 *    f. npx convex dev --run init
 */

import { getLLMConfig, LLMConfig } from './llm';

/** LLM 提供者状态信息 / LLM provider status info */
export interface LLMProviderStatus {
  provider: string;
  url: string;
  chatModel: string;
  embeddingModel: string;
  hasApiKey: boolean;
  isConfigured: boolean;
}

/**
 * 获取当前 LLM 提供者状态
 * Get the current LLM provider status.
 */
export function getLLMProviderStatus(): LLMProviderStatus {
  try {
    const config = getLLMConfig();
    return {
      provider: config.provider,
      url: config.url,
      chatModel: config.chatModel,
      embeddingModel: config.embeddingModel,
      hasApiKey: !!config.apiKey,
      isConfigured: true,
    };
  } catch {
    return {
      provider: 'unknown',
      url: '',
      chatModel: '',
      embeddingModel: '',
      hasApiKey: false,
      isConfigured: false,
    };
  }
}

/**
 * 验证 LLM 提供者配置
 * Validate the LLM provider configuration.
 * Returns a list of issues found, empty array means all good.
 */
export function validateLLMConfig(): string[] {
  const issues: string[] = [];

  try {
    const config = getLLMConfig();

    if (config.provider === 'openai' && !config.apiKey) {
      issues.push('OpenAI provider selected but OPENAI_API_KEY is not set');
    }
    if (config.provider === 'together' && !config.apiKey) {
      issues.push('Together.ai provider selected but TOGETHER_API_KEY is not set');
    }
    if (config.provider === 'custom') {
      if (!config.url) issues.push('Custom provider selected but LLM_API_URL is not set');
      if (!config.chatModel) issues.push('Custom provider selected but LLM_MODEL is not set');
      if (!config.embeddingModel)
        issues.push('Custom provider selected but LLM_EMBEDDING_MODEL is not set');
    }
  } catch (e) {
    issues.push(`Configuration error: ${e instanceof Error ? e.message : String(e)}`);
  }

  return issues;
}

/**
 * 获取 LLM 配置切换指南
 * Get instructions for switching to a specific provider.
 */
export function getSwitchInstructions(targetProvider: LLMConfig['provider']): string[] {
  const instructions: string[] = [];

  switch (targetProvider) {
    case 'openai':
      instructions.push(
        "1. Edit convex/util/llm.ts: set EMBEDDING_DIMENSION to 1536",
        "2. Run: npx convex env set OPENAI_API_KEY 'sk-...'",
        "3. (Optional) Run: npx convex env set OPENAI_CHAT_MODEL 'gpt-4o'",
        '4. Run: npx convex dev --run init',
      );
      break;
    case 'together':
      instructions.push(
        '1. Edit convex/util/llm.ts: set EMBEDDING_DIMENSION to 768',
        "2. Run: npx convex env set TOGETHER_API_KEY 'your-key'",
        '3. Run: npx convex dev --run init',
      );
      break;
    case 'ollama':
      instructions.push(
        '1. Edit convex/util/llm.ts: set EMBEDDING_DIMENSION to 1024',
        '2. Ensure Ollama is running at http://127.0.0.1:11434',
        '3. Run: ollama pull llama3 && ollama pull mxbai-embed-large',
        '4. Run: npx convex dev --run init',
      );
      break;
    case 'custom':
      instructions.push(
        '1. Edit convex/util/llm.ts: set EMBEDDING_DIMENSION to match your model',
        "2. Run: npx convex env set LLM_API_URL 'https://your-api.com'",
        "3. Run: npx convex env set LLM_API_KEY 'your-key'",
        "4. Run: npx convex env set LLM_MODEL 'model-name'",
        "5. Run: npx convex env set LLM_EMBEDDING_MODEL 'embedding-model-name'",
        '6. Run: npx convex dev --run init',
      );
      break;
  }

  return instructions;
}
