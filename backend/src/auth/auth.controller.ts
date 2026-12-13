import { Controller, Post, Get, Body, UseGuards, Req, Res, HttpCode, HttpStatus, Query, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { UserRole } from '@prisma/client';
import type { Response } from 'express';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private prisma: PrismaService,
  ) {}

  /**
   * Register new user
   */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() body: {
      email: string;
      password: string;
      firstName?: string;
      lastName?: string;
      role?: UserRole;
      profile?: { firstName?: string; lastName?: string };
    },
  ) {
    const firstName = body.firstName || body.profile?.firstName || '';
    const lastName = body.lastName || body.profile?.lastName || '';
    // Public registration must never grant privileged roles. Doctors and
    // administrators require a protected provisioning workflow.
    const role = UserRole.PATIENT;
    return await this.authService.register(
      body.email,
      body.password,
      firstName,
      lastName,
      role,
    );
  }

  /**
   * Login user
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() body: {
      email: string;
      password: string;
    },
  ) {
    return await this.authService.login(body.email, body.password);
  }

  /**
   * Verify email
   */
  @Get('verify-email')
  @HttpCode(HttpStatus.OK)
  async verifyEmail(@Query('token') token: string) {
    return await this.authService.verifyEmail(token);
  }

  /**
   * Resend verification email
   */
  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  async resendVerification(@Body() body: { email: string }) {
    // Implementation for resending verification email
    return { message: 'Verification email sent' };
  }

  /**
   * Google OAuth - Initiate
   */
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {
    // Guard redirects to Google
  }

  /**
   * Google OAuth - Callback
   */
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req, @Res() res: Response) {
    const { user, token } = req.user;

    // Redirect to frontend with token
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const redirectUrl = `${frontendUrl}/auth/callback?token=${token}&role=${user.role}`;

    return res.redirect(redirectUrl);
  }

  /**
   * Verify token
   */
  @Post('verify')
  @HttpCode(HttpStatus.OK)
  async verifyToken(@Body() body: { token: string }) {
    return await this.authService.verifyToken(body.token);
  }

  /**
   * Current authenticated user
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@Request() req) {
    const user = await this.prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { profile: true, doctor: true, patient: true },
    });

    if (!user) {
      return { user: null };
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        firstName: user.profile?.firstName || '',
        lastName: user.profile?.lastName || '',
        phone: user.profile?.phoneNumber || '',
        address: user.profile?.address || '',
        city: user.profile?.city || '',
        country: user.profile?.country || '',
        postalCode: user.profile?.postalCode || '',
        dateOfBirth: user.profile?.dateOfBirth || null,
        gender: user.profile?.gender || null,
        avatarUrl: user.profile?.avatarUrl || null,
        doctorId: user.doctor?.id,
        patientId: user.patient?.id,
        platformPoliciesAcceptedAt: user.platformPoliciesAcceptedAt,
        specialization: user.doctor?.specialization || [],
        licenseNumber: user.doctor?.licenseNumber || null,
        bio: user.doctor?.bio || null,
        consultationFee: user.doctor?.consultationFee ?? null,
        experienceYears: user.doctor?.experienceYears ?? null,
        languages: user.doctor?.languages || [],
        availableForOnline: user.doctor?.availableForOnline ?? null,
        bloodType: user.patient?.bloodType || null,
        allergies: user.patient?.allergies || [],
        emergencyContact: user.patient?.emergencyContact || null,
        insuranceInfo: user.patient?.insuranceInfo || null,
      },
    };
  }

  /**
   * Update profile (patient or doctor)
   */
  @Post('profile')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @Request() req,
    @Body()
    body: {
      firstName?: string;
      lastName?: string;
      phone?: string;
      address?: string;
      city?: string;
      country?: string;
      postalCode?: string;
      dateOfBirth?: string;
      gender?: string;
      bio?: string;
      specialization?: string[];
      languages?: string[];
      consultationFee?: number;
      experienceYears?: number;
      availableForOnline?: boolean;
      licenseNumber?: string;
      bloodType?: string;
      allergies?: string[];
      emergencyContact?: string;
      insuranceInfo?: Record<string, unknown> | null;
    },
  ) {
    return this.authService.updateProfile(req.user.userId, req.user.role, body);
  }

  /**
   * Accept platform distance-care policies
   */
  @Post('policies/accept')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async acceptPolicies(@Request() req) {
    const user = await this.prisma.user.update({
      where: { id: req.user.userId },
      data: { platformPoliciesAcceptedAt: new Date() },
    });
    return {
      success: true,
      platformPoliciesAcceptedAt: user.platformPoliciesAcceptedAt,
    };
  }
}
