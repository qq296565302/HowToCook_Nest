import { Model, Document } from 'mongoose';

export class DbHelper<T extends Document> {
  constructor(private readonly model: Model<T>) {}

  async create(data: Omit<T, keyof Document>): Promise<T> {
    const created = new this.model(data);
    return created.save();
  }

  async findAll(
    filter: Record<string, unknown> = {},
    selectFields?: string,
    page?: number,
    limit?: number,
  ): Promise<T[]> {
    let query = this.model.find(
      filter as unknown as Parameters<typeof this.model.find>[0],
    );

    if (selectFields) {
      query = query.select(selectFields) as typeof query;
    }

    if (page && limit) {
      const skip = (page - 1) * limit;
      query = query.skip(skip).limit(limit);
    }

    return query.exec();
  }

  async findOne(filter: Record<string, unknown>): Promise<T | null> {
    return this.model
      .findOne(filter as unknown as Parameters<typeof this.model.findOne>[0])
      .exec();
  }

  async update(
    filter: Record<string, unknown>,
    update: Record<string, unknown>,
  ): Promise<T | null> {
    return this.model
      .findOneAndUpdate(
        filter as unknown as Parameters<typeof this.model.findOneAndUpdate>[0],
        update as unknown as Parameters<typeof this.model.findOneAndUpdate>[1],
        { new: true },
      )
      .exec();
  }

  async delete(filter: Record<string, unknown>): Promise<T | null> {
    return this.model
      .findOneAndDelete(
        filter as unknown as Parameters<typeof this.model.findOneAndDelete>[0],
      )
      .exec();
  }

  async sample(size: number = 1): Promise<T[]> {
    return this.model.aggregate<T>([{ $sample: { size } }]).exec();
  }

  async sampleWithFilter(
    filter: Record<string, unknown> = {},
    size: number = 1,
  ): Promise<T[]> {
    return this.model
      .aggregate<T>([{ $match: filter }, { $sample: { size } }])
      .exec();
  }
}
