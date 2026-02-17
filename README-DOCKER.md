# Docker Setup for XamNow Online Assessment Ecosystem

## Prerequisites
- Docker Desktop installed on Windows
- Docker Compose installed (comes with Docker Desktop)

## Quick Start

### 1. Initial Setup
Run the following command in Windows PowerShell or Command Prompt:
```bash
docker-init.bat
```

This will:
- Build Docker containers
- Install PHP dependencies via Composer
- Install Node.js dependencies
- Setup database and run migrations
- Build frontend assets

### 2. Access Points
- **Application**: http://localhost:8080
- **phpMyAdmin**: http://localhost:8081
- **Database**: localhost:3306

### 3. Credentials
- **MySQL Database**: 
  - Username: `root`
  - Password: `ur48x`
  - Database: `online-assessment_staging2`

## Docker Commands

### Start containers
```bash
docker-compose up -d
```

### Stop containers
```bash
docker-compose down
```

### View logs
```bash
docker-compose logs -f app
```

### Execute commands in containers
```bash
# PHP/Laravel commands
docker-compose exec app php artisan migrate
docker-compose exec app composer install

# Node commands
docker-compose exec node npm install
docker-compose exec node npm run dev
```

### Rebuild containers
```bash
docker-compose up -d --build
```

## Development Workflow

### Running in development mode
```bash
# Start Vite dev server
docker-compose exec node npm run dev
```

### Running tests
```bash
docker-compose exec app php artisan test
```

### Code quality checks
```bash
# Laravel Pint (PHP formatter)
docker-compose exec app npm run pint

# ESLint (JavaScript linter)
docker-compose exec node npm run lint
```

## Troubleshooting

### Permission Issues
```bash
docker-compose exec app chmod -R 777 storage bootstrap/cache
```

### Clear Laravel cache
```bash
docker-compose exec app php artisan cache:clear
docker-compose exec app php artisan config:clear
docker-compose exec app php artisan view:clear
```

### Database connection issues
Make sure the MySQL container is running:
```bash
docker-compose ps
```

### Restart everything
```bash
docker-compose down
docker-compose up -d --build
```

## Container Structure
- **app**: PHP 8.2 with Apache, Laravel application
- **mysql**: MySQL 8.0 database
- **phpmyadmin**: Database management interface
- **redis**: Redis cache server
- **node**: Node.js for asset compilation