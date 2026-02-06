/**
 * AI Town 二次开发集中配置文件
 * Centralized configuration for secondary development.
 *
 * 修改此文件来定制您的 AI Town 实例。
 * Modify this file to customize your AI Town instance.
 *
 * 主要配置区域 / Main configuration areas:
 * 1. LLM 配置 - 选择和配置 LLM 提供者
 * 2. 游戏参数 - 调整游戏行为和时间参数
 * 3. 角色配置 - 定义 AI 角色的性格和行为
 * 4. 活动配置 - 定义角色可以执行的活动
 * 5. 地图配置 - 定义世界地图参数
 */

// ============================================================================
// 1. LLM 提供者配置 / LLM Provider Configuration
// ============================================================================

export type LLMProviderType = 'ollama' | 'openai' | 'together' | 'custom';

export interface LLMProviderConfig {
  provider: LLMProviderType;
  /** 嵌入向量维度，必须与提供者匹配 / Embedding dimension, must match provider */
  embeddingDimension: number;
  /** 环境变量名列表（需要设置的） / Required env variable names */
  requiredEnvVars: string[];
  /** 配置说明 */
  description: string;
}

export const LLM_PROVIDERS: Record<LLMProviderType, LLMProviderConfig> = {
  ollama: {
    provider: 'ollama',
    embeddingDimension: 1024,
    requiredEnvVars: [],
    description: '本地 Ollama 推理（默认） / Local Ollama inference (default)',
  },
  openai: {
    provider: 'openai',
    embeddingDimension: 1536,
    requiredEnvVars: ['OPENAI_API_KEY'],
    description: 'OpenAI API (gpt-4o-mini)',
  },
  together: {
    provider: 'together',
    embeddingDimension: 768,
    requiredEnvVars: ['TOGETHER_API_KEY'],
    description: 'Together.ai API (Llama-3)',
  },
  custom: {
    provider: 'custom',
    embeddingDimension: 1024,
    requiredEnvVars: ['LLM_API_URL', 'LLM_MODEL', 'LLM_EMBEDDING_MODEL'],
    description: '自定义 OpenAI 兼容 API / Custom OpenAI-compatible API',
  },
};

/**
 * 当前使用的 LLM 提供者
 * Current LLM provider in use.
 *
 * 切换提供者步骤 / Steps to switch provider:
 * 1. 修改此值 / Change this value
 * 2. 修改 convex/util/llm.ts 中的 EMBEDDING_DIMENSION / Update EMBEDDING_DIMENSION in convex/util/llm.ts
 * 3. 设置对应环境变量 / Set the required env variables via `npx convex env set`
 * 4. 重新部署 / Re-deploy with `npx convex dev`
 */
export const ACTIVE_LLM_PROVIDER: LLMProviderType = 'ollama';

// ============================================================================
// 2. 游戏参数配置 / Game Parameters Configuration
// ============================================================================

export const GAME_CONFIG = {
  /** 引擎相关 / Engine */
  engine: {
    /** 每个 tick 的时长（毫秒），控制渲染帧率 */
    tickDuration: 16, // ~60fps
    /** 每个 step 的时长（毫秒），控制状态同步频率 */
    stepInterval: 1000,
    /** 每步最大寻路次数 */
    maxPathfindsPerStep: 16,
  },

  /** 对话相关 / Conversation */
  conversation: {
    /** 对话后冷却时间（毫秒） */
    cooldown: 15000,
    /** 与同一玩家的对话冷却时间（毫秒） */
    playerCooldown: 60000,
    /** 对话最大持续时间（毫秒） */
    maxDuration: 10 * 60_000,
    /** 对话最大消息数 */
    maxMessages: 8,
    /** 接受邀请的概率 (0-1) */
    inviteAcceptProbability: 0.8,
    /** 邀请超时时间（毫秒） */
    inviteTimeout: 60000,
    /** 等待对方说话的超时（毫秒） */
    awkwardTimeout: 60_000,
    /** 消息冷却时间（毫秒） */
    messageCooldown: 2000,
    /** 对话触发距离（地图单位） */
    distance: 1.3,
  },

  /** 玩家相关 / Player */
  player: {
    /** 最大人类玩家数 */
    maxHumanPlayers: 8,
    /** 角色移动速度（格/秒） */
    movementSpeed: 0.75,
    /** 人类玩家空闲超时（毫秒） */
    humanIdleTimeout: 5 * 60 * 1000,
  },

  /** Agent 相关 / Agent */
  agent: {
    /** 操作超时时间（毫秒） */
    actionTimeout: 120_000,
    /** Agent 唤醒阈值（毫秒） */
    wakeupThreshold: 1000,
    /** 检索记忆数量 */
    numMemoriesToSearch: 3,
    /** 活动冷却时间（毫秒） */
    activityCooldown: 10_000,
  },

  /** 世界相关 / World */
  world: {
    /** 世界空闲超时（毫秒） */
    idleTimeout: 5 * 60 * 1000,
    /** 心跳间隔（毫秒） */
    heartbeatInterval: 60 * 1000,
  },

  /** 记忆相关 / Memory */
  memory: {
    /** 记忆过期时间（毫秒） */
    vacuumMaxAge: 2 * 7 * 24 * 60 * 60 * 1000,
    /** 批量删除大小 */
    deleteBatchSize: 64,
  },
};

// ============================================================================
// 3. 角色模板配置 / Character Template Configuration
// ============================================================================

/**
 * 角色描述接口
 * Character description interface for defining AI agent personalities.
 */
export interface CharacterDescription {
  /** 角色名称 / Character name */
  name: string;
  /** 精灵图 ID (f1-f8) / Sprite sheet ID */
  character: 'f1' | 'f2' | 'f3' | 'f4' | 'f5' | 'f6' | 'f7' | 'f8';
  /** 角色身份和性格描述 / Identity and personality description */
  identity: string;
  /** 角色的目标和行为计划 / Goals and behavior plan */
  plan: string;
}

/**
 * 自定义角色列表
 * Define your custom characters here.
 *
 * 使用方法 / Usage:
 * 1. 在此添加角色定义 / Add character definitions here
 * 2. 在 data/characters.ts 中导入并使用 / Import and use in data/characters.ts
 *
 * 示例 / Example:
 * ```ts
 * export const CUSTOM_CHARACTERS: CharacterDescription[] = [
 *   {
 *     name: '小明',
 *     character: 'f2',
 *     identity: '小明是一位热情的程序员...',
 *     plan: '你想要和每个人分享编程的乐趣。',
 *   },
 * ];
 * ```
 */
export const CUSTOM_CHARACTERS: CharacterDescription[] = [
  // 在此添加您的自定义角色 / Add your custom characters here
  // {
  //   name: 'CustomAgent',
  //   character: 'f2',
  //   identity: `Describe your character's personality, background, and traits here.`,
  //   plan: 'Describe what this character wants to achieve in conversations.',
  // },
];

// ============================================================================
// 4. 活动配置 / Activity Configuration
// ============================================================================

export interface ActivityDefinition {
  /** 活动描述 */
  description: string;
  /** 显示的表情符号 */
  emoji: string;
  /** 活动持续时间（毫秒） */
  duration: number;
}

/**
 * 自定义活动列表
 * Define custom activities that agents can perform.
 */
export const CUSTOM_ACTIVITIES: ActivityDefinition[] = [
  { description: 'reading a book', emoji: '📖', duration: 60_000 },
  { description: 'daydreaming', emoji: '🤔', duration: 60_000 },
  { description: 'gardening', emoji: '🥕', duration: 60_000 },
  // 在此添加更多活动 / Add more activities here
  // { description: 'playing chess', emoji: '♟️', duration: 120_000 },
  // { description: 'painting', emoji: '🎨', duration: 90_000 },
  // { description: 'meditating', emoji: '🧘', duration: 45_000 },
];

// ============================================================================
// 5. 对话提示词配置 / Conversation Prompt Configuration
// ============================================================================

/**
 * 对话系统提示词模板
 * Customize the prompt templates used for agent conversations.
 *
 * 可用变量 / Available variables:
 * - {playerName}: 当前角色名
 * - {otherPlayerName}: 对话对象名
 * - {identity}: 角色身份描述
 * - {plan}: 角色目标
 * - {memories}: 相关记忆列表
 */
export const PROMPT_TEMPLATES = {
  /** 开始对话的提示词 / Prompt for starting a conversation */
  startConversation: `You are {playerName}, and you just started a conversation with {otherPlayerName}.`,

  /** 继续对话的提示词 / Prompt for continuing a conversation */
  continueConversation: `You are {playerName}, and you're currently in a conversation with {otherPlayerName}.`,

  /** 离开对话的提示词 / Prompt for leaving a conversation */
  leaveConversation: `You are {playerName}, and you're currently in a conversation with {otherPlayerName}. You've decided to leave and would like to politely tell them you're leaving.`,

  /** 对话记忆总结的提示词 / Prompt for summarizing conversation memories */
  summarizeConversation: `You are {playerName}, and you just finished a conversation with {otherPlayerName}. Summarize the conversation from {playerName}'s perspective, using first-person pronouns like "I," and add if you liked or disliked this interaction.`,

  /** 回复长度限制提示 / Response length instruction */
  responseLengthInstruction: `Your response should be brief and within 200 characters.`,
};

// ============================================================================
// 6. 扩展点注册 / Extension Point Registry
// ============================================================================

/**
 * 消息处理中间件类型
 * Middleware type for processing agent messages before/after generation.
 */
export type MessageMiddleware = (
  message: string,
  context: {
    playerName: string;
    otherPlayerName: string;
    type: 'start' | 'continue' | 'leave';
  },
) => string;

/**
 * 消息后处理器列表
 * Register message post-processors here to transform generated messages.
 *
 * 示例 / Example:
 * ```ts
 * export const MESSAGE_POSTPROCESSORS: MessageMiddleware[] = [
 *   (message, ctx) => {
 *     // 添加角色特定的语言风格 / Add character-specific speech patterns
 *     if (ctx.playerName === '小明') {
 *       return message + ' 😊';
 *     }
 *     return message;
 *   },
 * ];
 * ```
 */
export const MESSAGE_POSTPROCESSORS: MessageMiddleware[] = [
  // 在此注册消息后处理器 / Register message post-processors here
];
