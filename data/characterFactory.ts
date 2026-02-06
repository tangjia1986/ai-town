/**
 * 角色工厂 - 简化角色创建和管理
 * Character Factory - Simplifies character creation and management.
 *
 * 使用方法 / Usage:
 *
 * ```ts
 * import { CharacterFactory } from './characterFactory';
 *
 * // 创建单个角色 / Create a single character
 * const hero = CharacterFactory.create({
 *   name: 'Hero',
 *   character: 'f2',
 *   identity: 'A brave adventurer...',
 *   plan: 'Explore the world.',
 * });
 *
 * // 批量创建角色 / Batch create characters
 * const team = CharacterFactory.createBatch([
 *   { name: 'Alice', character: 'f3', identity: '...', plan: '...' },
 *   { name: 'Bob', character: 'f4', identity: '...', plan: '...' },
 * ]);
 *
 * // 使用预设模板创建 / Create from preset template
 * const scholar = CharacterFactory.fromTemplate('scholar', {
 *   name: 'Dr. Wang',
 *   character: 'f5',
 * });
 * ```
 */

import { CharacterDescription } from '../dev.config';

/** 角色性格特征预设模板 / Personality trait preset templates */
export const CHARACTER_TEMPLATES: Record<
  string,
  { identity: string; plan: string }
> = {
  /** 友好外向型 / Friendly extrovert */
  friendly: {
    identity:
      '{name} is warm, approachable, and always eager to make new friends. They remember details about people and enjoy sharing stories. They have an infectious positive energy that puts everyone at ease.',
    plan: 'You want to make everyone feel welcome and build lasting friendships.',
  },

  /** 学者型 / Scholar type */
  scholar: {
    identity:
      '{name} is an intellectual who loves learning and discussing ideas. They are well-read, thoughtful, and enjoy deep conversations about science, philosophy, and art. They can be a bit absent-minded but are always willing to share knowledge.',
    plan: 'You want to learn new things from conversations and share interesting knowledge.',
  },

  /** 商人型 / Merchant type */
  merchant: {
    identity:
      '{name} is a shrewd businessperson with a keen eye for opportunity. They are charming and persuasive, always looking for ways to make deals. Despite their business-first attitude, they have a sense of fairness.',
    plan: 'You want to find business opportunities and negotiate advantageous deals.',
  },

  /** 艺术家型 / Artist type */
  artist: {
    identity:
      '{name} is a creative soul who sees beauty in everything. They are passionate about art, music, and self-expression. They can be moody and emotional but are deeply empathetic and inspiring.',
    plan: 'You want to find inspiration and share your creative vision with others.',
  },

  /** 冒险家型 / Adventurer type */
  adventurer: {
    identity:
      '{name} is a thrill-seeker who has traveled far and wide. They are brave, resourceful, and full of incredible stories from their journeys. They get restless when staying in one place too long.',
    plan: 'You want to find new adventures and share tales of your exploits.',
  },

  /** 神秘型 / Mysterious type */
  mysterious: {
    identity:
      '{name} is enigmatic and reserved. They seem to know things others do not and speak in cryptic but meaningful ways. They observe more than they speak and have an air of wisdom.',
    plan: 'You want to observe people and share wisdom only when the time is right.',
  },

  /** 助手型 / Helper type */
  helper: {
    identity:
      '{name} is selfless and devoted to helping others. They are patient, kind, and always ready to lend a hand or offer advice. They find joy in solving other people\'s problems.',
    plan: 'You want to help everyone you meet with whatever they need.',
  },

  /** 幽默型 / Comedian type */
  comedian: {
    identity:
      '{name} is the life of the party. They love making people laugh and can find humor in any situation. They use jokes and wit to connect with people but also hide their own vulnerabilities behind humor.',
    plan: 'You want to make everyone laugh and keep the mood light.',
  },
};

export class CharacterFactory {
  /**
   * 创建单个角色
   * Create a single character with full specification.
   */
  static create(desc: CharacterDescription): CharacterDescription {
    return { ...desc };
  }

  /**
   * 批量创建角色
   * Create multiple characters at once.
   */
  static createBatch(descriptions: CharacterDescription[]): CharacterDescription[] {
    return descriptions.map((desc) => CharacterFactory.create(desc));
  }

  /**
   * 从预设模板创建角色
   * Create a character from a preset template.
   *
   * @param templateName - 模板名称 (friendly, scholar, merchant, artist, adventurer, mysterious, helper, comedian)
   * @param overrides - 覆盖模板的属性 / Properties to override from template
   */
  static fromTemplate(
    templateName: keyof typeof CHARACTER_TEMPLATES,
    overrides: Pick<CharacterDescription, 'name' | 'character'> &
      Partial<Pick<CharacterDescription, 'identity' | 'plan'>>,
  ): CharacterDescription {
    const template = CHARACTER_TEMPLATES[templateName];
    if (!template) {
      throw new Error(
        `Unknown template: ${templateName}. Available: ${Object.keys(CHARACTER_TEMPLATES).join(', ')}`,
      );
    }

    const identity = (overrides.identity ?? template.identity).replace(
      /\{name\}/g,
      overrides.name,
    );
    const plan = (overrides.plan ?? template.plan).replace(/\{name\}/g, overrides.name);

    return {
      name: overrides.name,
      character: overrides.character,
      identity,
      plan,
    };
  }

  /**
   * 列出所有可用的角色模板
   * List all available character templates.
   */
  static listTemplates(): string[] {
    return Object.keys(CHARACTER_TEMPLATES);
  }

  /**
   * 合并默认角色和自定义角色
   * Merge default characters with custom ones.
   * Custom characters with the same name will override defaults.
   */
  static mergeCharacters(
    defaults: CharacterDescription[],
    customs: CharacterDescription[],
  ): CharacterDescription[] {
    const merged = new Map<string, CharacterDescription>();
    for (const char of defaults) {
      merged.set(char.name, char);
    }
    for (const char of customs) {
      merged.set(char.name, char);
    }
    return Array.from(merged.values());
  }
}
