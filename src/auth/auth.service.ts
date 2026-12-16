import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { Model, Types } from 'mongoose';
import { Session, SessionDocument } from './session.schema.js';
import { User, UserDocument } from './user.schema.js';
import type { GoogleProfile } from './auth.types.js';

interface TokenPayload { sub: string; role: 'admin'; sessionId: string; type: 'access' | 'refresh'; }

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Session.name) private readonly sessionModel: Model<SessionDocument>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  get googleConfig() {
    const clientId = this.config.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.config.get<string>('GOOGLE_CLIENT_SECRET');
    const callbackUrl = this.config.get<string>('GOOGLE_CALLBACK_URL');
    const adminEmail = this.config.get<string>('ADMIN_EMAIL')?.toLowerCase();
    if (!clientId || !clientSecret || !callbackUrl || !adminEmail) {
      throw new Error('Google OAuth is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL, and ADMIN_EMAIL.');
    }
    return { clientId, clientSecret, callbackUrl, adminEmail };
  }

  createState() { return randomBytes(32).toString('hex'); }

  getGoogleAuthorizationUrl(state: string) {
    const { clientId, callbackUrl } = this.googleConfig;
    const params = new URLSearchParams({ client_id: clientId, redirect_uri: callbackUrl, response_type: 'code', scope: 'openid email profile', state, access_type: 'offline', prompt: 'select_account' });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  async exchangeGoogleCode(code: string): Promise<GoogleProfile> {
    const { clientId, clientSecret, callbackUrl } = this.googleConfig;
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: callbackUrl, grant_type: 'authorization_code' }) });
    if (!tokenResponse.ok) throw new UnauthorizedException('Google authentication failed');
    const tokens = await tokenResponse.json() as { access_token?: string };
    if (!tokens.access_token) throw new UnauthorizedException('Google authentication failed');
    const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${tokens.access_token}` } });
    if (!profileResponse.ok) throw new UnauthorizedException('Google authentication failed');
    const profile = await profileResponse.json() as GoogleProfile;
    const { adminEmail } = this.googleConfig;
    if (!profile.email_verified || profile.email.toLowerCase() !== adminEmail) throw new UnauthorizedException('This account is not authorized');
    return profile;
  }

  async provisionAndCreateSession(profile: GoogleProfile, metadata: { userAgent?: string; ipAddress?: string }) {
    const email = profile.email.toLowerCase();
    const user = await this.userModel.findOneAndUpdate({ email }, { $set: { email, name: profile.name, picture: profile.picture, role: 'admin', lastLoginAt: new Date() } }, { upsert: true, new: true, setDefaultsOnInsert: true }).exec();
    if (!user) throw new UnauthorizedException('Unable to create administrator session');
    return this.createSession(user, metadata);
  }

  async createSession(user: UserDocument, metadata: { userAgent?: string; ipAddress?: string }) {
    const rawRefresh = randomBytes(48).toString('base64url');
    const session = await this.sessionModel.create({ userId: user._id, refreshTokenHash: this.hash(rawRefresh), expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), ...metadata });
    const access = await this.jwt.signAsync({ sub: user._id.toString(), role: 'admin', sessionId: session._id.toString(), type: 'access' } satisfies TokenPayload, { secret: this.secret('JWT_ACCESS_SECRET'), expiresIn: '15m' });
    const refresh = await this.jwt.signAsync({ sub: user._id.toString(), role: 'admin', sessionId: session._id.toString(), type: 'refresh' } satisfies TokenPayload, { secret: this.secret('JWT_REFRESH_SECRET'), expiresIn: '30d' });
    return { user, access, refresh };
  }

  async validateAccessToken(token: string): Promise<UserDocument> {
    const payload = await this.verify(token, 'access');
    const user = await this.userModel.findById(payload.sub).exec();
    if (!user || user.role !== 'admin') throw new UnauthorizedException('Unauthorized');
    return user;
  }

  async rotateRefreshToken(token: string, metadata: { userAgent?: string; ipAddress?: string }) {
    const payload = await this.verify(token, 'refresh');
    const session = await this.sessionModel.findById(payload.sessionId).exec();
    if (!session || session.revokedAt || session.expiresAt <= new Date() || !this.safeCompare(session.refreshTokenHash, this.hash(token))) throw new UnauthorizedException('Session expired');
    session.revokedAt = new Date(); await session.save();
    const user = await this.userModel.findById(payload.sub).exec();
    if (!user) throw new UnauthorizedException('Session expired');
    return this.createSession(user, metadata);
  }

  async revoke(token?: string) { if (!token) return; try { const payload = await this.verify(token, 'refresh'); await this.sessionModel.findByIdAndUpdate(payload.sessionId, { revokedAt: new Date() }).exec(); } catch { /* logout is idempotent */ } }

  private async verify(token: string, type: TokenPayload['type']) { const payload = await this.jwt.verifyAsync<TokenPayload>(token, { secret: this.secret(type === 'access' ? 'JWT_ACCESS_SECRET' : 'JWT_REFRESH_SECRET') }); if (payload.type !== type) throw new UnauthorizedException('Unauthorized'); return payload; }
  private secret(name: string) { const value = this.config.get<string>(name); if (!value || value.length < 32) throw new Error(`${name} must be configured with at least 32 characters`); return value; }
  private hash(value: string) { return createHash('sha256').update(value).digest('hex'); }
  private safeCompare(a: string, b: string) { const left = Buffer.from(a); const right = Buffer.from(b); return left.length === right.length && timingSafeEqual(left, right); }
}
