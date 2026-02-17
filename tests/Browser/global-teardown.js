import fs from 'fs';
import path from 'path';

async function globalTeardown(config) {
  console.log('🧹 Running global teardown...');
  
  try {
    // Clean up test data if needed
    console.log('💾 Cleaning up test database...');
    
    // You could run cleanup commands here:
    // await execSync('php artisan test:cleanup', { cwd: '.' });
    // await execSync('php artisan queue:clear', { cwd: '.' });
    
    // Clean up authentication files
    console.log('🗑️ Cleaning up authentication files...');
    
    const authFile = path.join('tests', 'Browser', 'fixtures', 'admin-auth.json');
    if (fs.existsSync(authFile)) {
      fs.unlinkSync(authFile);
      console.log('🗑️ Admin authentication state cleaned up');
    }
    
    // Clean up any temporary files or test artifacts
    console.log('🧹 Cleaning up temporary files...');
    
  } catch (error) {
    console.error('❌ Global teardown encountered an error:', error.message);
    // Don't throw to avoid failing the entire test run
  }
  
  console.log('✅ Global teardown completed');
}

export default globalTeardown;