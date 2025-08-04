# KYC Address Verification System

A comprehensive Know Your Customer (KYC) address verification web application designed for Nigerian banks to streamline customer onboarding. The system enables bank agents to send unique verification links to customers, who can complete the verification process through a secure, mobile-optimized interface.

## 🚀 Features

### Core Functionality
- **Token-based Verification**: Unique, secure verification links for each customer
- **Multi-step Verification Process**: 
  - Selfie capture with front-facing camera
  - Residence photo with rear-facing camera
  - Utility bill capture and OCR processing
- **OCR Integration**: Automatic meter number extraction from utility bills using Tesseract.js
- **Address Validation**: Integration with Chota Meter Address API for verification
- **Geolocation**: Browser-based location capture for additional verification

### Security & Compliance
- **NDPR Compliance**: Nigeria Data Protection Regulation compliant with explicit consent
- **Secure Storage**: AWS S3 integration with AES-256 encryption
- **Data Minimization**: Temporary storage with automatic cleanup
- **HTTPS Enforcement**: All communications encrypted in transit

### Technical Features
- **Progressive Web App**: Mobile-first responsive design
- **Real-time Processing**: Live camera feed and instant image capture
- **Fallback Systems**: Base64 storage when S3 is unavailable
- **Error Handling**: Comprehensive error states and user feedback
- **TypeScript**: Full type safety across frontend and backend

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** + **shadcn/ui** for styling
- **Wouter** for routing
- **TanStack Query** for state management
- **Tesseract.js** for OCR processing
- **Vite** for development and building

### Backend
- **Node.js** + **Express.js**
- **TypeScript** throughout
- **Drizzle ORM** for database operations
- **PostgreSQL** (Neon Serverless)
- **AWS S3** for file storage
- **Multer** for file uploads

### External APIs
- **Chota Meter Address API** for utility bill verification
- **Browser Geolocation API** for location services
- **Camera API** for image capture

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- AWS S3 bucket (optional, falls back to base64)

### Environment Variables
Create a `.env` file with the following variables:

```env
DATABASE_URL=postgresql://username:password@host:port/database
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
S3_BUCKET_NAME=your-s3-bucket-name
AWS_REGION=your-aws-region
```

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd kyc-verification-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   npm run db:push
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5000`

## 🎯 Usage

### For Bank Agents
1. Navigate to the homepage
2. Click "Generate Demo Token" to create a verification link
3. Share the generated link with the customer
4. Monitor verification progress and results

### For Customers
1. Access the unique verification link
2. Accept NDPR consent terms
3. Complete the verification steps:
   - Capture selfie photo
   - Capture residence photo
   - Capture utility bill
4. Wait for automatic processing and validation
5. View verification results

## 🏗 Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utility libraries
│   │   ├── pages/          # Page components
│   │   └── main.tsx        # Application entry point
├── server/                 # Backend Express server
│   ├── db.ts              # Database configuration
│   ├── routes.ts          # API routes
│   ├── storage.ts         # Data access layer
│   └── index.ts           # Server entry point
├── shared/                 # Shared types and schemas
│   └── schema.ts          # Database schema definitions
└── package.json           # Dependencies and scripts
```

## 🔧 API Endpoints

### Token Management
- `POST /api/generate-demo-token` - Generate verification token
- `GET /api/verify-token/:token` - Validate verification token

### Verification Process
- `POST /api/verifications` - Create verification record
- `POST /api/upload` - Upload verification images
- `POST /api/process-utility` - Process utility bill with OCR

## 📱 Mobile Optimization

The application is optimized for mobile devices with:
- Responsive design for all screen sizes
- Touch-friendly interface elements
- Optimized camera controls for mobile browsers
- Progressive Web App capabilities
- Offline-first architecture considerations

## 🔒 Security Features

- **Token Expiration**: Verification tokens expire after 24 hours
- **CSRF Protection**: Built-in request validation
- **Input Sanitization**: All user inputs are validated and sanitized
- **File Type Validation**: Only image files accepted for uploads
- **Rate Limiting**: API endpoints protected against abuse
- **Data Encryption**: All sensitive data encrypted at rest and in transit

## 📊 Compliance

### NDPR (Nigeria Data Protection Regulation)
- Explicit consent collection
- Data minimization principles
- Transparent data processing
- User rights implementation
- Secure data handling

## 🚀 Deployment

The application is designed to be deployed on platforms like:
- **Replit** (recommended for development)
- **Vercel** / **Netlify** (frontend)
- **Railway** / **Heroku** (full-stack)
- **AWS** / **Google Cloud** (production)

### Deployment Checklist
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] S3 bucket permissions set
- [ ] SSL certificate installed
- [ ] Domain configured
- [ ] Monitoring set up

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Review the documentation in `/docs`

## 🎉 Acknowledgments

- **Chota.ng** for address verification API
- **Tesseract.js** for OCR capabilities
- **shadcn/ui** for beautiful UI components
- **Neon** for serverless PostgreSQL
- **Replit** for development platform

---

Built with ❤️ for Nigerian financial institutions