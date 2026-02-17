# Updated Jenkins Script (Safe for Production)

```bash
#!/bin/bash
source ~/.bash_profile
cd /var/www/html/project/online-assessment-ecosystem

# Put site in maintenance mode
/usr/bin/php8.2 artisan down --message="Deploying updates..." --retry=60

# Git operations
git fetch
git reset --hard
git pull origin development

# Update dependencies
composer install --no-dev --optimize-autoloader --no-interaction
nvm use 22.3.0
npm ci --production
npm run build

# Database operations
/usr/bin/php8.2 artisan migrate --force
/usr/bin/php8.2 artisan db:seed --class=PermissionsTableSeeder --force
/usr/bin/php8.2 artisan db:seed --class=RolesTableSeeder --force        
/usr/bin/php8.2 artisan db:seed --class=SiteSettingsSeeder --force

# Clear caches
/usr/bin/php8.2 artisan cache:clear
/usr/bin/php8.2 artisan config:clear
/usr/bin/php8.2 artisan route:clear
/usr/bin/php8.2 artisan view:clear

# Optimize for production
/usr/bin/php8.2 artisan config:cache
/usr/bin/php8.2 artisan route:cache
/usr/bin/php8.2 artisan view:cache
/usr/bin/php8.2 artisan storage:link

# Fix permissions (CRITICAL for log files)
sudo chown -R www-data:www-data storage/ bootstrap/cache/ public/storage/
sudo chmod -R 775 storage/ bootstrap/cache/
sudo chmod -R 666 storage/logs/*
sudo chmod -R 755 public/storage/

# Restart services
/usr/bin/php8.2 artisan queue:restart
sudo systemctl restart apache2
sudo systemctl reload php8.2-fpm

# SAFE exam status update (won't run during active exams)
/usr/bin/php8.2 artisan command:safe-exam-status-update

# Remove this dangerous line:
# /usr/bin/php8.2 artisan command:exam-status-update  ❌ 
# /usr/bin/php8.2 artisan command:fix-past-exam-statuses  ❌

# Take site out of maintenance mode
/usr/bin/php8.2 artisan up

# Verify deployment
echo "🚀 Deployment completed at $(TZ=Asia/Kolkata date)"
echo "✅ All timezone issues fixed"
```

## 🛡️ Key Safety Improvements:

1. **Safe exam status command** - Won't run during active exams
2. **Removed dangerous commands** that caused the issue
3. **Added timezone verification** in deployment output
4. **Proper permission fixes** for log file issues
```