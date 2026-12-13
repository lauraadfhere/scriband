# BILLIANT Healthcare Backend API

NestJS-based backend for the BILLIANT Healthcare Platform.

## Technology Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with Prisma ORM
- **Caching**: Redis (ioredis)
- **Authentication**: JWT with Passport
- **API Documentation**: Swagger/OpenAPI
- **Private clinical storage**: Cloudflare R2 through the AWS SDK
- **Public media delivery**: Cloudinary signed uploads

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and configure:
- Database connection (PostgreSQL)
- Redis connection
- JWT secret
- Cloudflare R2 credentials
- Cloudinary credentials for non-clinical media
- Frontend URL for CORS

Required storage variables:

```dotenv
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=scriband-medical-files
# Optional only for intentionally public, non-clinical R2 assets:
R2_PUBLIC_URL=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Use a long random secret; changing it prevents existing files from decrypting.
FILE_ENCRYPTION_SECRET=
```

Medical PDFs, DOCX files, and diagnostic images use `POST
/consultation/files/upload`. The backend encrypts each file with a unique key,
stores only the encrypted blob in a private R2 bucket, and authorizes every
download through `GET /consultation/files/:fileId/download`.

`POST /upload/media` sends images/videos to Cloudinary and is only for public or
non-clinical media. Do not send protected health information to Cloudinary
unless your Cloudinary plan and contract explicitly provide the required
healthcare controls and BAA.

### 3. Database Setup

Run Prisma migrations:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Start Development Server

```bash
npm run start:dev
```

The API will be available at `http://localhost:3001`

API Documentation: `http://localhost:3001/api/docs`

## Database Schema

The Prisma schema includes:

- **Users & Authentication**: User accounts with role-based access
- **Patients**: Patient profiles, medical history, allergies
- **Doctors**: Doctor profiles, qualifications, schedules, ratings
- **Appointments**: Booking system with video/voice/chat/in-person options
- **Medical Records**: Diagnoses, treatments, attachments
- **Prescriptions**: Digital prescriptions with medication details
- **Laboratory**: Lab test results and reports

## API Endpoints (Planned)

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh access token

### Patients
- `GET /patients/profile` - Get patient profile
- `PUT /patients/profile` - Update patient profile
- `GET /patients/medical-records` - Get medical history

### Doctors
- `GET /doctors` - List all verified doctors
- `GET /doctors/:id` - Get doctor details
- `GET /doctors/:id/schedule` - Get doctor's schedule
- `POST /doctors/register` - Register as doctor

### Appointments
- `POST /appointments` - Book appointment
- `GET /appointments` - List user appointments
- `PUT /appointments/:id` - Update appointment
- `DELETE /appointments/:id` - Cancel appointment

### Prescriptions
- `GET /prescriptions` - List prescriptions
- `POST /prescriptions` - Create prescription (doctors only)

### Secure case files
- `POST /consultation/files/upload` - Encrypt and share case files
- `GET /consultation/files/:fileId/download` - Authorized decrypt/download
- `POST /upload/media` - Public, non-clinical Cloudinary media upload

## Development Commands

```bash
# Development
yarn start:dev

# Production build
yarn build
yarn start:prod

# Linting
yarn lint

# Testing
yarn test
yarn test:e2e

# Prisma
npx prisma studio          # Open Prisma Studio
npx prisma migrate dev     # Create and apply migration
npx prisma generate        # Generate Prisma Client
```

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Request throttling/rate limiting
- CORS configuration
- Input validation with class-validator
- SQL injection prevention (Prisma ORM)
- Per-file AES-256 encryption before private R2 storage
- Patient/assigned-doctor/admin authorization on every clinical download
- Consent logging and consultation audit trails

> Storage configuration alone does not make a deployment HIPAA/GDPR compliant.
> Confirm vendor contracts/BAAs, regional data residency, retention/deletion
> policies, access logging, key rotation, backups, and incident procedures before
> handling production patient data.

## Next Steps

1. Add malware scanning and file-content signature validation
2. Configure encryption-key rotation with a managed KMS
3. Implement real-time features (WebSocket)
4. Integrate a production payment gateway
