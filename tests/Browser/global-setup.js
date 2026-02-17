import { chromium } from '@playwright/test';

async function globalSetup(config) {
  console.log('🔧 Setting up global test environment...');
  
  // Start browser for authentication setup
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  try {
    const baseURL = process.env.APP_URL || 'http://host.docker.internal:8080';
    
    // Check if application is running
    console.log(`📡 Checking application availability at ${baseURL}...`);
    await page.goto(baseURL, { waitUntil: 'networkidle' });
    console.log('✅ Application is accessible');
    
    // Setup test data or database state if needed
    console.log('💾 Preparing test database state...');
    
    // You could run Laravel commands here:
    // await execSync('php artisan migrate:fresh --seed', { cwd: '.' });
    // await execSync('php artisan queue:work --daemon', { cwd: '.' });
    
    // Pre-authenticate admin if needed and save auth state
    console.log('🔐 Pre-authenticating admin user...');
    await page.goto(`${baseURL}/admin/login`);
    await page.fill('input[name="email"]', 'admin@example.com');
    await page.fill('input[name="password"]', 'password');
    await page.click('button[type="submit"]');
    
    // Wait for successful login
    await page.waitForURL(/admin\/dashboard/, { timeout: 10000 });
    console.log('✅ Admin authentication successful');
    
    // Save authenticated state
    await context.storageState({ path: 'tests/Browser/fixtures/admin-auth.json' });
    console.log('💾 Admin authentication state saved');
    
  } catch (error) {
    console.error('❌ Global setup failed:', error.message);
    throw error;
  } finally {
    await browser.close();
  }
  
  console.log('✅ Global setup completed successfully');
}

export default globalSetup;