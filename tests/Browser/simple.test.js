import { test, expect } from '@playwright/test';

test.describe('Simple Connection Test', () => {
    
    test('Check basic application connectivity', async ({ page }) => {
        console.log('🔍 Testing basic connectivity...');
        
        // Navigate to admin login using direct Laravel routes without assets
        await page.goto('http://host.docker.internal:8080/admin/login');
        
        console.log('📄 Page loaded, checking for basic elements...');
        
        // Get the HTML content and check for basic Inertia app structure
        const content = await page.content();
        console.log('🔍 Looking for app div...');
        
        // Check if Inertia app div exists
        const appDiv = await page.locator('#app').count();
        console.log(`📦 App div count: ${appDiv}`);
        
        // Wait for any potential JS to load (even if it fails)
        await page.waitForTimeout(5000);
        
        // Try to find any input elements that might have loaded
        const inputs = await page.locator('input').count();
        console.log(`🔢 Inputs found: ${inputs}`);
        
        // Check for any text that indicates page loaded
        const hasSignIn = await page.locator('text=Sign In').count();
        console.log(`✏️ "Sign In" text found: ${hasSignIn}`);
        
        // Try alternative selectors
        const hasEmail = await page.locator('[placeholder*="email"], [placeholder*="Email"]').count();
        console.log(`📧 Email inputs found: ${hasEmail}`);
        
        const hasPassword = await page.locator('[placeholder*="password"], [placeholder*="Password"]').count();
        console.log(`🔒 Password inputs found: ${hasPassword}`);
        
        // If no form elements, let's see what we have
        if (inputs === 0) {
            console.log('❌ No form elements found - assets not loading properly');
            
            // Check for script tags
            const scripts = await page.locator('script').count();
            console.log(`📜 Script tags found: ${scripts}`);
            
            // Try to trigger manual page render or wait longer
            await page.waitForTimeout(10000);
            
            // Check again
            const inputsAfterWait = await page.locator('input').count();
            console.log(`🔢 Inputs after wait: ${inputsAfterWait}`);
        }
    });
});