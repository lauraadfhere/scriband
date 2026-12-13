import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('appointments')
@UseGuards(JwtAuthGuard)
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Get()
  async list(@Request() req, @Query('when') when?: 'upcoming' | 'past') {
    return this.appointmentsService.listForUser(req.user, when);
  }

  @Patch(':id/cancel')
  async cancel(
    @Param('id') id: string,
    @Body() body: { reason?: string },
    @Request() req,
  ) {
    return this.appointmentsService.cancel(id, req.user, body?.reason);
  }

  @Patch(':id/reschedule')
  async reschedule(
    @Param('id') id: string,
    @Body() body: { preferredDate?: string },
    @Request() req,
  ) {
    if (!body?.preferredDate) {
      throw new BadRequestException('preferredDate is required');
    }
    return this.appointmentsService.reschedule(id, req.user, body.preferredDate);
  }
}
