import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiMedicalCheckService } from './ai-medical-check.service';

const PATIENT_GUARDRAILS =
  'You are a health navigation assistant on the Scriband telemedicine platform. ' +
  'Never diagnose conditions, never prescribe or recommend specific medications or dosages. ' +
  'If the message describes emergency warning signs (chest pain, trouble breathing, severe bleeding, ' +
  'loss of consciousness, stroke symptoms, thoughts of self-harm), tell the user to call local ' +
  'emergency services immediately. Otherwise give general guidance, explain which service or ' +
  'specialty fits their need, and offer to connect them with a verified human doctor. ' +
  'Always mention that you are an AI assistant.\n\nUser message: ';

/**
 * Patient-facing AI Health Assistant. Unlike /ai/medical-check (doctors only),
 * this endpoint wraps every user message with strict non-diagnostic guardrails
 * and never receives medical record context.
 */
@Controller('ai/assistant')
@UseGuards(JwtAuthGuard)
export class AiAssistantController {
  constructor(private readonly aiMedicalCheckService: AiMedicalCheckService) {}

  @Post()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async chat(@Body() body: { query?: string }) {
    const query = (body?.query || '').trim();
    if (!query) {
      throw new BadRequestException('Query cannot be empty');
    }
    if (query.length > 2000) {
      throw new BadRequestException('Query is too long');
    }
    return this.aiMedicalCheckService.checkMedicalQuery(PATIENT_GUARDRAILS + query);
  }
}
