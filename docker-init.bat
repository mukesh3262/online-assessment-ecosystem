@echo off
echo Starting Docker setup for XamNow Online Assessment Ecosystem...

REM Build and start containers
echo Building Docker containers...
docker-compose up -d --build

REM Wait for MySQL to be ready
echo Waiting for MySQL to be ready...
timeout /t 30 /nobreak

REM Install PHP dependencies
echo Installing PHP dependencies...
docker-compose exec app composer install

REM Generate application key
echo Generating application key...
docker-compose exec app php artisan key:generate

REM Create storage link
echo Creating storage link...
docker-compose exec app php artisan storage:link

REM Run migrations
echo Running database migrations...
docker-compose exec app php artisan migrate --seed

REM Install Node dependencies
echo Installing Node dependencies...
docker-compose exec node npm install

REM Build assets
echo Building frontend assets...
docker-compose exec node npm run build

REM Set permissions
echo Setting permissions...
docker-compose exec app chmod -R 777 storage bootstrap/cache

echo.
echo Docker setup complete!
echo Application is available at: http://localhost:8080
echo phpMyAdmin is available at: http://localhost:8081
echo.
echo Default credentials:
echo Database: root / ur48x
echo phpMyAdmin: root / ur48x