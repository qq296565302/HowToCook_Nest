import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Recipe, RecipeDocument } from '../schemas/recipe.schema';
import { Tips, TipsDocument } from '../schemas/tips.schema';
import { DbHelper } from '../utils/db-helper';

interface RecipeFilter {
  [key: string]: unknown;
  category_cn?: string | { $nin: string[] };
  category_code?: string;
  tags?: { $in: string[] } | { $regex: RegExp; $options?: string };
  title?: { $ne: string } | { $all: RegExp[] };
  $or?: Array<{
    title?: { $all: RegExp[] };
    $and?: Array<{ 'ingredients.name'?: { $regex: RegExp } }>;
  }>;
}

@Injectable()
export class RecipesService {
  private readonly logger = new Logger(RecipesService.name);
  private dbHelper: DbHelper<RecipeDocument>;

  constructor(
    @InjectModel(Recipe.name || 'Recipe')
    private recipeModel: Model<RecipeDocument>,
    @InjectModel(Tips.name || 'Tips')
    private tipsModel: Model<TipsDocument>,
  ) {
    this.dbHelper = new DbHelper(this.recipeModel as any);
  }

  async findByKeyword(
    keyword?: string,
    category_cn?: string,
    tag?: string,
    page?: number,
    limit?: number,
  ): Promise<Recipe[]> {
    const filter: RecipeFilter = {};

    if (category_cn) {
      filter.category_cn = category_cn;
    }

    if (tag) {
      filter.tags = { $in: [tag] };
    }

    let regexes: RegExp[] = [];
    if (keyword) {
      const keywords = keyword
        .split(/[,，\s、]+/)
        .filter((k) => k.trim().length > 0);

      if (keywords.length > 0) {
        regexes = keywords.map((k) => new RegExp(k, 'i'));

        const ingredientConditions = regexes.map((r) => ({
          'ingredients.name': { $regex: r },
        }));

        filter.$or = [
          { title: { $all: regexes } },
          { $and: ingredientConditions },
        ];
      }
    }

    const results = await this.dbHelper.findAll(filter, undefined, page, limit);

    if (regexes.length > 0) {
      return results.sort((a, b) => {
        const aTitleMatch = regexes.every((r) => r.test(a.title));
        const bTitleMatch = regexes.every((r) => r.test(b.title));

        if (aTitleMatch && !bTitleMatch) return -1;
        if (!aTitleMatch && bTitleMatch) return 1;
        return 0;
      });
    }

    return results;
  }

  getHelper(): DbHelper<RecipeDocument> {
    return this.dbHelper;
  }

  async randomRecipe(): Promise<Recipe[]> {
    const filter: RecipeFilter = {
      category_cn: { $nin: ['半成品', '调料'] } as any,
    };

    try {
      const results = await this.dbHelper.sampleWithFilter(filter, 2);
      return results || [];
    } catch (error) {
      this.logger.error(
        'Failed to get random recipes',
        error instanceof Error ? error : undefined,
      );
      throw error;
    }
  }

  async getBabyFood(): Promise<Recipe[]> {
    return this.dbHelper.findAll({ category_code: 'baby_food' });
  }

  async findByTags(
    tags: string,
    excludeTitle?: string,
    category_cn?: string,
  ): Promise<Recipe[]> {
    if (!tags || tags.trim().length === 0) {
      return [];
    }

    const filter: RecipeFilter = {
      tags: { $regex: new RegExp(tags, 'i') },
    };

    if (excludeTitle) {
      filter.title = { $ne: excludeTitle };
    }

    if (category_cn) {
      filter.category_cn = category_cn;
    }

    const allMatches = await this.dbHelper.findAll(filter);

    const maxCount = Math.min(allMatches.length, 5);
    if (maxCount === 0) {
      return [];
    }

    return this.shuffleArray(allMatches).slice(0, maxCount);
  }

  async getTips(): Promise<Tips[]> {
    return this.tipsModel
      .find({})
      .select('_id category_cn description title')
      .lean()
      .exec();
  }

  async getTipsDetail(id: string): Promise<Tips | null> {
    if (!Types.ObjectId.isValid(id)) {
      this.logger.warn(`Invalid ObjectId format: ${id}`);
      return null;
    }

    return this.tipsModel.findOne({ _id: id }).lean().exec();
  }

  async getCategoryStats(): Promise<{ categories: string[]; count: number }> {
    const categories = await this.recipeModel.distinct('category_cn');
    const filteredCategories = categories.filter(
      (c) => c && c.trim().length > 0,
    );

    return {
      categories: filteredCategories,
      count: filteredCategories.length,
    };
  }

  async getTagsStats(): Promise<{ tags: string[]; count: number }> {
    const tags = await this.recipeModel.distinct('tags');
    const filteredTags = tags.filter((t) => t && t.trim().length > 0);

    return {
      tags: filteredTags,
      count: filteredTags.length,
    };
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
  }
}
