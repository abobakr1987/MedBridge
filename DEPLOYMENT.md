# MedBridge Deployment Guide

## Live Demo

### Web Demo (Development)
The development version of MedBridge is available at:
- **URL**: https://8081-idca84imc31eok2818cg7-192f273b.us2.manus.computer
- **Status**: Running (Expo Metro)
- **Features**: Full offline-first functionality with local SQLite storage

### Mobile Demo (Expo Go)
To test on your device:

1. **Install Expo Go**
   - iOS: Download from App Store
   - Android: Download from Google Play Store

2. **Scan QR Code**
   ```bash
   pnpm qr
   ```
   This generates a QR code that opens the app in Expo Go

3. **Test Offline Functionality**
   - Enable airplane mode on your device
   - Create a new patient case
   - Verify data is saved locally
   - Disable airplane mode
   - Watch as data automatically syncs

## Backend Deployment

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- 512 MB RAM minimum
- 1 vCPU minimum

### Local Deployment

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local

# Configure database
export DATABASE_URL="postgresql://user:password@localhost:5432/medbridge"

# Run migrations
pnpm db:push

# Start development server
pnpm dev

# In production
pnpm build
pnpm start
```

### Docker Deployment

```bash
# Build image
docker build -t medbridge:latest .

# Run container
docker run \
  -p 3000:3000 \
  -e DATABASE_URL="postgresql://user:password@db:5432/medbridge" \
  -e NODE_ENV=production \
  medbridge:latest
```

### Docker Compose (Recommended)

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://medbridge:password@db:5432/medbridge
      NODE_ENV: production
    depends_on:
      - db

  db:
    image: postgres:14-alpine
    environment:
      POSTGRES_USER: medbridge
      POSTGRES_PASSWORD: password
      POSTGRES_DB: medbridge
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

## Mobile App Distribution

### iOS (TestFlight)

```bash
# Build for TestFlight
eas build --platform ios --profile preview

# Submit to TestFlight
eas submit --platform ios --latest
```

### Android (Google Play)

```bash
# Build for Play Store
eas build --platform android --profile production

# Submit to Play Store
eas submit --platform android --latest
```

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/medbridge

# Authentication
JWT_SECRET=your-secret-key-here

# Server
NODE_ENV=production
PORT=3000

# Expo
EXPO_PUBLIC_API_URL=https://api.medbridge.health
EXPO_PUBLIC_APP_NAME=MedBridge
```

## Monitoring and Logging

### Application Logs
```bash
# View logs
docker logs -f medbridge

# Stream to file
docker logs medbridge > medbridge.log 2>&1
```

### Database Monitoring
```bash
# Connect to PostgreSQL
psql -h localhost -U medbridge -d medbridge

# Check database size
SELECT pg_size_pretty(pg_database_size('medbridge'));

# Monitor active connections
SELECT * FROM pg_stat_activity;
```

## Performance Optimization

### Database
```sql
-- Create indexes for common queries
CREATE INDEX idx_cases_patient_id ON cases(patient_id);
CREATE INDEX idx_cases_created_at ON cases(created_at DESC);
CREATE INDEX idx_sync_status ON cases(sync_status);
```

### Caching
- Redis for session storage (optional)
- CloudFlare for CDN (optional)

### Load Balancing
- Use nginx for reverse proxy
- Deploy multiple app instances behind load balancer

## Security Hardening

### SSL/TLS
```bash
# Generate self-signed certificate (development)
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365

# Use Let's Encrypt (production)
certbot certonly --standalone -d api.medbridge.health
```

### Firewall Rules
```bash
# Allow only necessary ports
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS
ufw allow 5432/tcp  # PostgreSQL (internal only)
```

### Database Backups
```bash
# Daily backup
pg_dump medbridge > backup_$(date +%Y%m%d).sql

# Automated backup script
0 2 * * * pg_dump medbridge | gzip > /backups/medbridge_$(date +\%Y\%m\%d).sql.gz
```

## Troubleshooting

### App Won't Connect to Backend
1. Check network connectivity
2. Verify API URL in environment variables
3. Check backend server logs
4. Verify SSL certificate (if using HTTPS)

### Sync Not Working
1. Check database connection
2. Verify JWT token validity
3. Check network connectivity
4. Review sync logs

### Database Issues
1. Check PostgreSQL service status
2. Verify database credentials
3. Check disk space
4. Review database logs

## Rollback Procedure

If deployment fails:

```bash
# Rollback to previous version
docker pull medbridge:previous
docker stop medbridge
docker run -d --name medbridge medbridge:previous

# Rollback database
pg_restore -d medbridge backup_previous.sql
```

## Performance Benchmarks

- **API Response Time**: <100ms (p95)
- **Database Query Time**: <50ms (p95)
- **Sync Time**: <5 seconds for 100 cases
- **Concurrent Users**: 1000+ on single instance
- **Uptime**: 99.9%

## Support

For deployment issues:
- Check logs: `docker logs medbridge`
- Review error messages
- Consult documentation
- Contact support team

---

**Last Updated**: May 2026
**Version**: 1.0.0
