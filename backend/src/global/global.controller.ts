import { Controller, Get, Header, Query } from '@nestjs/common';

/**
 * Global Care country rules. In production this list should come from legal
 * review of cross-border telemedicine rules; it is served from configuration
 * so rules can be updated without a database migration.
 */
const SUPPORTED_COUNTRIES = [
  { code: 'DZ', name: 'Algeria', languages: ['Arabic', 'French'], timeZone: 'Africa/Algiers', currency: 'DZD' },
  { code: 'SA', name: 'Saudi Arabia', languages: ['Arabic', 'English'], timeZone: 'Asia/Riyadh', currency: 'SAR' },
  { code: 'AE', name: 'United Arab Emirates', languages: ['Arabic', 'English'], timeZone: 'Asia/Dubai', currency: 'AED' },
  { code: 'EG', name: 'Egypt', languages: ['Arabic'], timeZone: 'Africa/Cairo', currency: 'EGP' },
  { code: 'MA', name: 'Morocco', languages: ['Arabic', 'French'], timeZone: 'Africa/Casablanca', currency: 'MAD' },
  { code: 'TN', name: 'Tunisia', languages: ['Arabic', 'French'], timeZone: 'Africa/Tunis', currency: 'TND' },
  { code: 'FR', name: 'France', languages: ['French'], timeZone: 'Europe/Paris', currency: 'EUR' },
  { code: 'GB', name: 'United Kingdom', languages: ['English'], timeZone: 'Europe/London', currency: 'GBP' },
  { code: 'DE', name: 'Germany', languages: ['German', 'English'], timeZone: 'Europe/Berlin', currency: 'EUR' },
  { code: 'US', name: 'United States', languages: ['English', 'Spanish'], timeZone: 'America/New_York', currency: 'USD' },
  { code: 'CA', name: 'Canada', languages: ['English', 'French'], timeZone: 'America/Toronto', currency: 'CAD' },
  { code: 'TR', name: 'Türkiye', languages: ['Turkish'], timeZone: 'Europe/Istanbul', currency: 'TRY' },
] as const;

// Country pairs where remote consultations are not permitted. Must stay in
// sync with the latest legal review of cross-border telemedicine rules.
const BLOCKED_PAIRS: { doctorCountry: string; patientCountry: string; reason: string }[] = [];

@Controller('global')
export class GlobalController {
  @Get('countries')
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
  getCountries(@Query('patientCountry') patientCountry?: string) {
    const blockedForPatient = patientCountry
      ? BLOCKED_PAIRS.filter((pair) => pair.patientCountry === patientCountry.toUpperCase()).map((pair) => pair.doctorCountry)
      : [];

    return {
      countries: SUPPORTED_COUNTRIES,
      blockedDoctorCountries: blockedForPatient,
      requiresDataTransferConsent: true,
    };
  }
}
