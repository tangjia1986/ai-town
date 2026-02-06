/**
 * Agent 行为扩展层 - 二次开发核心扩展点
 * Agent Behavior Extension Layer - Core extension point for secondary development.
 *
 * 此模块提供了 Agent 行为的可插拔扩展机制，允许开发者：
 * This module provides a pluggable extension mechanism for agent behavior:
 *
 * 1. 自定义对话发起策略 / Custom conversation initiation strategies
 * 2. 自定义活动选择逻辑 / Custom activity selection logic
 * 3. 自定义记忆处理流程 / Custom memory processing pipeline
 * 4. 对话消息后处理 / Message post-processing
 *
 * 使用方法 / Usage:
 * ```ts
 * import { AgentBehaviorRegistry } from './agentBehavior';
 *
 * // 注册自定义活动选择器 / Register custom activity selector
 * AgentBehaviorRegistry.registerActivitySelector((agent, context) => {
 *   if (context.timeOfDay === 'morning') {
 *     return { description: 'exercising', emoji: '🏃', duration: 60_000 };
 *   }
 *   return null; // 返回 null 使用默认行为 / return null to use default behavior
 * });
 *
 * // 注册对话过滤器 / Register conversation filter
 * AgentBehaviorRegistry.registerConversationFilter((agent, candidate) => {
 *   // 返回 false 阻止对话 / return false to prevent conversation
 *   return true;
 * });
 * ```
 */

import { ACTIVITIES } from '../constants';

// ============================================================================
// 类型定义 / Type Definitions
// ============================================================================

/** Agent 上下文信息 / Agent context information */
export interface AgentContext {
  agentId: string;
  playerId: string;
  position: { x: number; y: number };
  lastConversation?: number;
  lastInviteAttempt?: number;
}

/** 候选对话对象 / Conversation candidate */
export interface ConversationCandidate {
  playerId: string;
  position: { x: number; y: number };
  isHuman: boolean;
}

/** 活动定义 / Activity definition */
export interface Activity {
  description: string;
  emoji: string;
  duration: number;
}

/** 活动选择器 / Activity selector function type */
export type ActivitySelector = (
  agent: AgentContext,
  availableActivities: Activity[],
) => Activity | null;

/** 对话过滤器 / Conversation filter function type */
export type ConversationFilter = (
  agent: AgentContext,
  candidate: ConversationCandidate,
) => boolean;

/** 消息转换器 / Message transformer function type */
export type MessageTransformer = (
  message: string,
  context: {
    playerName: string;
    otherPlayerName: string;
    messageType: 'start' | 'continue' | 'leave';
  },
) => string;

/** 记忆评分器 / Memory scorer function type */
export type MemoryScorer = (
  memory: { description: string; importance: number; lastAccess: number },
  query: string,
) => number | null;

// ============================================================================
// 行为注册中心 / Behavior Registry
// ============================================================================

/**
 * Agent 行为注册中心
 * Central registry for customizing agent behaviors.
 *
 * 所有扩展通过此注册中心注册和管理。
 * All extensions are registered and managed through this registry.
 */
export class AgentBehaviorRegistry {
  private static activitySelectors: ActivitySelector[] = [];
  private static conversationFilters: ConversationFilter[] = [];
  private static messageTransformers: MessageTransformer[] = [];
  private static memoryScorers: MemoryScorer[] = [];

  // ---- 活动选择 / Activity Selection ----

  /**
   * 注册自定义活动选择器
   * Register a custom activity selector.
   * 如果返回 Activity 则使用该活动，返回 null 则继续尝试下一个选择器。
   */
  static registerActivitySelector(selector: ActivitySelector): void {
    this.activitySelectors.push(selector);
  }

  /**
   * 选择活动 - 依次调用已注册的选择器，如果都返回 null 则使用随机默认行为
   * Select an activity by running through registered selectors.
   */
  static selectActivity(agent: AgentContext): Activity {
    const activities = [...ACTIVITIES];
    for (const selector of this.activitySelectors) {
      const result = selector(agent, activities);
      if (result) return result;
    }
    // 默认：随机选择 / Default: random selection
    return activities[Math.floor(Math.random() * activities.length)];
  }

  // ---- 对话过滤 / Conversation Filtering ----

  /**
   * 注册对话过滤器
   * Register a conversation filter.
   * 返回 false 阻止与该候选人的对话。
   */
  static registerConversationFilter(filter: ConversationFilter): void {
    this.conversationFilters.push(filter);
  }

  /**
   * 检查是否应该与候选人对话
   * Check if the agent should converse with a candidate.
   */
  static shouldConverse(agent: AgentContext, candidate: ConversationCandidate): boolean {
    for (const filter of this.conversationFilters) {
      if (!filter(agent, candidate)) return false;
    }
    return true;
  }

  // ---- 消息转换 / Message Transformation ----

  /**
   * 注册消息转换器
   * Register a message transformer.
   * 转换器按注册顺序依次执行。
   */
  static registerMessageTransformer(transformer: MessageTransformer): void {
    this.messageTransformers.push(transformer);
  }

  /**
   * 转换消息 - 依次应用所有注册的转换器
   * Transform a message by applying all registered transformers.
   */
  static transformMessage(
    message: string,
    context: {
      playerName: string;
      otherPlayerName: string;
      messageType: 'start' | 'continue' | 'leave';
    },
  ): string {
    let result = message;
    for (const transformer of this.messageTransformers) {
      result = transformer(result, context);
    }
    return result;
  }

  // ---- 记忆评分 / Memory Scoring ----

  /**
   * 注册自定义记忆评分器
   * Register a custom memory scorer.
   * 返回的分数将与默认分数相加。
   */
  static registerMemoryScorer(scorer: MemoryScorer): void {
    this.memoryScorers.push(scorer);
  }

  /**
   * 获取额外记忆分数
   * Get additional memory score from registered scorers.
   */
  static getAdditionalMemoryScore(
    memory: { description: string; importance: number; lastAccess: number },
    query: string,
  ): number {
    let additionalScore = 0;
    for (const scorer of this.memoryScorers) {
      const score = scorer(memory, query);
      if (score !== null) additionalScore += score;
    }
    return additionalScore;
  }

  // ---- 管理 / Management ----

  /**
   * 清除所有注册的扩展（主要用于测试）
   * Clear all registered extensions (mainly for testing).
   */
  static clearAll(): void {
    this.activitySelectors = [];
    this.conversationFilters = [];
    this.messageTransformers = [];
    this.memoryScorers = [];
  }

  /**
   * 获取注册状态概要
   * Get a summary of registered extensions.
   */
  static getSummary(): {
    activitySelectors: number;
    conversationFilters: number;
    messageTransformers: number;
    memoryScorers: number;
  } {
    return {
      activitySelectors: this.activitySelectors.length,
      conversationFilters: this.conversationFilters.length,
      messageTransformers: this.messageTransformers.length,
      memoryScorers: this.memoryScorers.length,
    };
  }
}
