import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';
import { Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'activity_logs' })
export class ActivityLog {
  @Prop({ required: true, trim: true })
  action: string;

  @Prop({ required: true, trim: true })
  resourceType: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  administratorId: Types.ObjectId;

  @Prop({ trim: true })
  resourceId?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export type ActivityLogDocument = HydratedDocument<ActivityLog>;
export const ActivityLogSchema = SchemaFactory.createForClass(ActivityLog);
ActivityLogSchema.index({ createdAt: -1 });
