import { Model, Document } from 'mongoose';

/**
 * 数据库操作封装类
 * Encapsulates basic CRUD operations for MongoDB using Mongoose.
 */
export class DbHelper<T extends Document> {
  constructor(private readonly model: Model<T>) {}

  /**
   * 创建数据
   * Create a new document.
   * @param data Data to create
   * @returns Created document
   */
  async create(data: any): Promise<T> {
    const created = new this.model(data);
    return created.save();
  }

  /**
   * 查询所有数据
   * Find all documents matching the filter.
   * @param filter Query filter
   * @param selectFields Fields to return (optional)
   * @param page Page number (optional, 1-based)
   * @param limit Items per page (optional)
   * @returns Array of documents
   */
  async findAll(
    filter: any = {},
    selectFields?: string,
    page?: number,
    limit?: number,
  ): Promise<T[]> {
    let query = this.model.find(filter);

    if (selectFields) {
      query = query.select(selectFields) as any;
    }

    if (page && limit) {
      const skip = (page - 1) * limit;
      query = query.skip(skip).limit(limit) as any;
    }

    return query.exec() as any;
  }

  /**
   * 查询单条数据
   * Find one document matching the filter.
   * @param filter Query filter
   * @returns Document or null
   */
  async findOne(filter: any): Promise<T | null> {
    return this.model.findOne(filter).exec();
  }

  /**
   * 更新数据
   * Update a document matching the filter.
   * @param filter Query filter
   * @param update Update data
   * @returns Updated document or null
   */
  async update(filter: any, update: any): Promise<T | null> {
    return this.model.findOneAndUpdate(filter, update, { new: true }).exec();
  }

  /**
   * 删除数据
   * Delete a document matching the filter.
   * @param filter Query filter
   * @returns Deleted document or null
   */
  async delete(filter: any): Promise<T | null> {
    return this.model.findOneAndDelete(filter).exec();
  }

  /**
   * 随机获取数据
   * Get random documents.
   * @param size Number of documents to retrieve
   * @returns Array of random documents
   */
  async sample(size: number = 1): Promise<T[] | null> {
    return this.model.aggregate([{ $sample: { size } }]).exec();
  }
}
