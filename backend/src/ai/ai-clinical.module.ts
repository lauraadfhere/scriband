import { Module } from '@nestjs/common';
import { AiClinicalService } from './ai-clinical.service';
import { AiMedicalCheckService } from './ai-medical-check.service';
import { AiMedicalCheckController } from './ai-medical-check.controller';
import { AiAssistantController } from './ai-assistant.controller';

@Module({
  providers: [AiClinicalService, AiMedicalCheckService],
  controllers: [AiMedicalCheckController, AiAssistantController],
  exports: [AiClinicalService, AiMedicalCheckService],
})
export class AiClinicalModule {}
