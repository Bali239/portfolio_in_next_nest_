import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { Types } from 'mongoose';
import { ActivityLog, ActivityLogDocument } from './activity.schema.js';

@Injectable()
export class ActivityService {
  constructor(@InjectModel(ActivityLog.name) private readonly model: Model<ActivityLogDocument>) {}
  async record(action: string, resourceType: string, administratorId: string, resourceId?: string) { return this.model.create({ action, resourceType, administratorId: new Types.ObjectId(administratorId), resourceId }); }
  recent(limit = 10) { return this.model.find().sort({ createdAt: -1 }).limit(limit).populate('administratorId', 'name email').lean().exec(); }
}
