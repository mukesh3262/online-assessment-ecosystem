import { test, expect } from '@playwright/test';

test.describe('Debug Tests', () => {
    const BASE_URL = 'http://host.docker.internal:8080';
    
    test('Check what is actually on admin login page', async ({ page }) => {
        console.log('🔍 Debugging admin login page...');
        
        // Listen for console errors
        page.on('console', msg => {
            if (msg.type() === 'error') {
                console.log('❌ Console error:', msg.text());
            }
        });
        
        // Listen for page errors
        page.on('pageerror', error => {
            console.log('❌ Page error:', error.message);
        });
        
        await page.goto(`${BASE_URL}/admin/login`);
        
        // Wait a bit for JS to load
        await page.waitForTimeout(3000);
        
        // Take a screenshot
        await page.screenshot({ path: 'debug-admin-login.png', fullPage: true });
        
        // Get page title
        const title = await page.title();
        console.log(`📄 Page title: ${title}`);
        
        // Get page URL
        console.log(`🔗 Current URL: ${page.url()}`);
        
        // Check for any input elements
        const inputs = await page.locator('input').count();
        console.log(`🔢 Number of input elements found: ${inputs}`);
        
        // Get all input attributes
        for (let i = 0; i < inputs; i++) {
            const input = page.locator('input').nth(i);
            const type = await input.getAttribute('type');
            const name = await input.getAttribute('name');
            const id = await input.getAttribute('id');
            const placeholder = await input.getAttribute('placeholder');
            console.log(`Input ${i}: type="${type}", name="${name}", id="${id}", placeholder="${placeholder}"`);
        }
        
        // Check for buttons
        const buttons = await page.locator('button').count();
        console.log(`🔢 Number of button elements found: ${buttons}`);
        
        for (let i = 0; i < buttons; i++) {
            const button = page.locator('button').nth(i);
            const type = await button.getAttribute('type');
            const text = await button.textContent();
            console.log(`Button ${i}: type="${type}", text="${text}"`);
        }
        
        // Check for form elements
        const forms = await page.locator('form').count();
        console.log(`🔢 Number of form elements found: ${forms}`);
        
        // Get page content (first 1000 chars)
        const content = await page.content();
        console.log(`📝 Page content (first 1000 chars):`);
        console.log(content.substring(0, 1000));
    });
    
    test('Check student login page', async ({ page }) => {
        console.log('🔍 Debugging student login page...');
        
        await page.goto(`${BASE_URL}/login`);
        
        // Take a screenshot
        await page.screenshot({ path: 'debug-student-login.png', fullPage: true });
        
        // Get page title
        const title = await page.title();
        console.log(`📄 Page title: ${title}`);
        
        // Get page URL
        console.log(`🔗 Current URL: ${page.url()}`);
        
        // Check for any input elements
        const inputs = await page.locator('input').count();
        console.log(`🔢 Number of input elements found: ${inputs}`);
        
        // Get all input attributes
        for (let i = 0; i < inputs; i++) {
            const input = page.locator('input').nth(i);
            const type = await input.getAttribute('type');
            const name = await input.getAttribute('name');
            const id = await input.getAttribute('id');
            const placeholder = await input.getAttribute('placeholder');
            console.log(`Input ${i}: type="${type}", name="${name}", id="${id}", placeholder="${placeholder}"`);
        }
    });
});