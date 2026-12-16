import type { UserDocument } from './user.schema.js';

export interface AuthenticatedRequest extends Request {
  user: UserDocument;
}

export interface GoogleProfile {
  email: string;
  email_verified: boolean;
  name: string;
  picture?: string;
}
