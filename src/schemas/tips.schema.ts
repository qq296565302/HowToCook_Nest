import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type TipsDocument = HydratedDocument<Tips>;

@Schema({ _id: false })
export class Tips {
  @Prop()
  _id: string;

  @Prop()
  title: string;

  @Prop()
  description: string;

  @Prop()
  category_cn: string;
}

export const TipsSchema = SchemaFactory.createForClass(Tips);
