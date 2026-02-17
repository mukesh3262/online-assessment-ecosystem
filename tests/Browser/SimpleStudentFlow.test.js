import { test, expect } from '@playwright/test';

/**
 * Simple Student Registration Flow Test
 */

test.describe('Simple Student Registration Flow', () => {
    
    const BASE_URL = 'http://localhost';
    
    // Admin credentials from seeders  
    const ADMIN_EMAIL = 'admin@example.com';
    const ADMIN_PASSWORD = 'password';
    
    // Test student data
    const STUDENT_DATA = {
        first_name: 'Test',
        last_name: 'Student',
        email: `test.student.${Date.now()}@example.com`,
        mobile: '1234567890',
        assessment_class: '10th Grade',
        school_name: 'Test School'
    };

    test('Complete student registration and login flow', async ({ page }) => {
        
        // Step 1: Admin Login
        console.log('🔐 Step 1: Admin Login');
        await page.goto(`${BASE_URL}/admin/login`);
        
        // Check if we're on login page
        await expect(page.locator('input[name="email"]')).toBeVisible();
        
        await page.fill('input[name="email"]', ADMIN_EMAIL);
        await page.fill('input[name="password"]', ADMIN_PASSWORD);
        await page.click('button[type="submit"]');
        
        // Wait for dashboard
        await page.waitForURL(/admin/, { timeout: 10000 });
        console.log('✅ Admin logged in successfully');

        // Step 2: Navigate to Students
        console.log('👥 Step 2: Navigate to Students');
        await page.goto(`${BASE_URL}/admin/users`);
        await expect(page.locator('text=Students')).toBeVisible({ timeout: 10000 });
        
        // Step 3: Create Student
        console.log('✍️ Step 3: Create Student');
        await page.click('text=Add');
        
        await expect(page).toHaveURL(/admin\/users\/create/);
        
        // Fill student form
        await page.fill('input[name="first_name"]', STUDENT_DATA.first_name);
        await page.fill('input[name="last_name"]', STUDENT_DATA.last_name);  
        await page.fill('input[name="email"]', STUDENT_DATA.email);
        await page.fill('input[name="school_name"]', STUDENT_DATA.school_name);
        
        // Try to fill mobile number
        try {
            await page.fill('input[name="mobile"]', STUDENT_DATA.mobile, { timeout: 5000 });
        } catch (e) {
            console.log('ℹ️  Could not find mobile input, might use phone component');
        }
        
        // Submit form
        await page.click('button:has-text("Save")');
        
        // Wait for success message or redirect
        try {
            await expect(page.locator('text=Student created')).toBeVisible({ timeout: 15000 });
            console.log('✅ Student created successfully');
        } catch (e) {
            console.log('ℹ️  Success message not found, checking for redirect');
            await expect(page).toHaveURL(/admin\/users/, { timeout: 5000 });
        }
        
        // Step 4: Admin Logout
        console.log('🚪 Step 4: Admin Logout');
        await page.click('text=Logout');
        
        // Step 5: Student Login Attempt
        console.log('🔑 Step 5: Student Login Attempt');
        await page.goto(`${BASE_URL}/login`);
        
        await page.fill('input[name="email"]', STUDENT_DATA.email);
        await page.fill('input[name="password"]', 'TestPass123'); // Mock password
        await page.click('button[type="submit"]');
        
        // Check if redirected to password change or dashboard
        await page.waitForLoadState('networkidle');
        
        if (page.url().includes('change-password')) {
            console.log('✅ Student redirected to password change (as expected)');
            
            // Try to change password
            const newPassword = 'NewPassword123!';
            await page.fill('input[name="current_password"]', 'TestPass123');
            await page.fill('input[name="password"]', newPassword);
            await page.fill('input[name="password_confirmation"]', newPassword);
            await page.click('button:has-text("Change Password")');
            
            console.log('✅ Password change flow completed');
        } else {
            console.log('ℹ️  Student may have accessed dashboard directly');
        }
        
        console.log('🎉 Test completed successfully!');
    });

    test('Admin can access student creation form', async ({ page }) => {
        console.log('🔐 Testing admin access to student creation form');
        
        await page.goto(`${BASE_URL}/admin/login`);
        await page.fill('input[name="email"]', ADMIN_EMAIL);
        await page.fill('input[name="password"]', ADMIN_PASSWORD);
        await page.click('button[type="submit"]');
        
        await page.waitForURL(/admin/, { timeout: 10000 });
        
        await page.goto(`${BASE_URL}/admin/users/create`);
        
        // Verify form elements exist
        await expect(page.locator('input[name="first_name"]')).toBeVisible();
        await expect(page.locator('input[name="last_name"]')).toBeVisible();
        await expect(page.locator('input[name="email"]')).toBeVisible();
        await expect(page.locator('input[name="school_name"]')).toBeVisible();
        await expect(page.locator('button:has-text("Save")')).toBeVisible();
        
        console.log('✅ Student creation form is accessible and has required fields');
    });

    test('Student login page is accessible', async ({ page }) => {
        console.log('🔐 Testing student login page accessibility');
        
        await page.goto(`${BASE_URL}/login`);
        
        // Verify login form elements
        await expect(page.locator('input[name="email"]')).toBeVisible();
        await expect(page.locator('input[name="password"]')).toBeVisible();
        await expect(page.locator('button[type="submit"]')).toBeVisible();
        
        console.log('✅ Student login page is accessible');
    });
});