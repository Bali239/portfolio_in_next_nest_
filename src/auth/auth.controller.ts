import { Controller, Get, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { AdminAuthGuard } from './auth.guard.js';

const stateCookie = 'portfolio_oauth_state';
const accessCookie = 'portfolio_access';
const refreshCookie = 'portfolio_refresh';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Get('google')
  google(@Res() response: Response) { const state = this.auth.createState(); response.cookie(stateCookie, state, this.cookieOptions(10 * 60 * 1000)); return response.redirect(this.auth.getGoogleAuthorizationUrl(state)); }

  @Get('google/callback')
  async callback(@Req() request: Request, @Res() response: Response) {
    const queryState = typeof request.query.state === 'string' ? request.query.state : '';
    const savedState = request.cookies?.[stateCookie];
    if (!savedState || savedState !== queryState) throw new UnauthorizedException('Invalid OAuth state');
    const code = typeof request.query.code === 'string' ? request.query.code : '';
    if (!code) throw new UnauthorizedException('Google authorization was cancelled');
    const profile = await this.auth.exchangeGoogleCode(code);
    const session = await this.auth.provisionAndCreateSession(profile, { userAgent: request.get('user-agent'), ipAddress: request.ip });
    this.setSessionCookies(response, session.access, session.refresh);
    response.clearCookie(stateCookie, this.cookieOptions());
    return response.redirect(`${process.env.FRONTEND_URL ?? 'http://localhost:3000'}/admin`);
  }

  @Get('me')
  @UseGuards(AdminAuthGuard)
  me(@Req() request: Request & { user?: unknown }) { return request.user; }

  @Get('refresh')
  async refresh(@Req() request: Request, @Res() response: Response) { const session = await this.auth.rotateRefreshToken(request.cookies?.[refreshCookie], { userAgent: request.get('user-agent'), ipAddress: request.ip }); this.setSessionCookies(response, session.access, session.refresh); return response.json(session.user); }

  @Get('logout')
  async logout(@Req() request: Request, @Res() response: Response) { await this.auth.revoke(request.cookies?.[refreshCookie]); response.clearCookie(accessCookie, this.cookieOptions()); response.clearCookie(refreshCookie, this.cookieOptions()); return response.status(204).send(); }

  private setSessionCookies(response: Response, access: string, refresh: string) { response.cookie(accessCookie, access, this.cookieOptions(15 * 60 * 1000)); response.cookie(refreshCookie, refresh, this.cookieOptions(30 * 24 * 60 * 60 * 1000)); }
  private cookieOptions(maxAge = 0) { return { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, maxAge, domain: process.env.COOKIE_DOMAIN || undefined, path: '/' }; }
}
