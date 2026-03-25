import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Recipe, RecipeDocument } from '../schemas/recipe.schema';
import { Tips, TipsDocument } from '../schemas/tips.schema';
import { DbHelper } from '../utils/db-helper';

@Injectable()
export class RecipesService {
  private dbHelper: DbHelper<RecipeDocument>;

  constructor(
    @InjectModel(Recipe.name || 'Recipe')
    private recipeModel: Model<RecipeDocument>,
    @InjectModel(Tips.name || 'Tips')
    private tipsModel: Model<TipsDocument>,
  ) {
    this.dbHelper = new DbHelper(this.recipeModel as any);
  }

  /**
   * 根据关键字模糊查询菜谱
   * 支持多关键字，分隔符支持：, ， 空格 、
   * 查询逻辑：Title 同时包含所有关键字 OR Ingredients 列表同时包含所有关键字
   * @param keyword 搜索关键字
   * @param category_cn 菜谱分类
   * @param tag 菜谱标签
   * @param page 页码（从1开始）
   * @param limit 每页数量
   * @returns 匹配的菜谱列表
   */
  async findByKeyword(
    keyword?: string,
    category_cn?: string,
    tag?: string,
    page?: number,
    limit?: number,
  ): Promise<Recipe[]> {
    const filter: any = {};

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

        (filter as { $or?: any[] }).$or = [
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

  // 可以暴露 dbHelper 以供其他操作，或者封装其他 CRUD 方法
  getHelper() {
    return this.dbHelper;
  }

  /**
   * 随机获取两道不重复的菜谱
   * 排除 category_cn 为"半成品"或"调料"的数据
   * @returns 随机菜谱数组
   */
  async randomRecipe(): Promise<Recipe[]> {
    const filter = {
      category_cn: { $nin: ['半成品', '调料'] },
    };
    const results = await this.dbHelper.sampleWithFilter(filter, 2);
    return results || [];
  }

  /**
   * 获取所有婴儿食品菜谱
   * @returns 婴儿食品菜谱列表
   */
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

    const filter: any = {
      tags: { $regex: tags, $options: 'i' },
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

    const shuffled = allMatches.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, maxCount);
  }

  async getTips(): Promise<Tips[]> {
    return this.tipsModel
      .find({})
      .select('_id category_cn description title')
      .lean()
      .exec();
  }

  async getTipsDetail(id: string): Promise<Tips | null> {
    return this.tipsModel.findOne({ _id: id }).lean().exec();
  }

  async getCategoryStats(): Promise<{ categories: string[]; count: number }> {
    const categories = await this.recipeModel.distinct('category_cn');
    return {
      categories: categories.filter((c) => c && c.trim().length > 0),
      count: categories.filter((c) => c && c.trim().length > 0).length,
    };
  }

  async getTagsStats(): Promise<{ tags: string[]; count: number }> {
    const tags = await this.recipeModel.distinct('tags');
    return {
      tags: tags.filter((t) => t && t.trim().length > 0),
      count: tags.filter((t) => t && t.trim().length > 0).length,
    };
  }
}
