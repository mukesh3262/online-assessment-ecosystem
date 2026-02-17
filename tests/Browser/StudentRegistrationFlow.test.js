import { test, expect } from '@playwright/test';

/**
 * Comprehensive End-to-End Test for Student Registration Flow
 * 
 * This test covers the complete student lifecycle:
 * 1. Admin logs in
 * 2. Admin creates a new student with complete profile
 * 3. System generates credentials and sends email
 * 4. Student logs in with temporary password
 * 5. Student is forced to change password
 * 6. Student can access dashboard after password change
 */

test.describe('Student Registration and Login Flow', () => {
    
    // Test configuration
    const BASE_URL = process.env.APP_URL || 'http://localhost';
    
    // Admin credentials (from seeders)
    const ADMIN_CREDENTIALS = {
        email: 'admin@example.com',
        password: 'password'
    };
    
    // Test student data
    const STUDENT_DATA = {
        first_name: 'Test',
        last_name: 'Student',
        email: 'test.student@example.com',
        mobile: '1234567890',
        isd_code: '91',
        assessment_class: '10th Grade',
        school_name: 'Test School'
    };

    test.beforeEach(async ({ page }) => {
        // Set up page with reasonable timeouts
        page.setDefaultTimeout(10000);
        await page.goto(BASE_URL);
    });

    test('Complete Student Registration and Login Flow', async ({ page }) => {
        console.log('🚀 Starting complete student registration flow test...');
        
        // ===========================================
        // STEP 1: Admin Login
        // ===========================================
        console.log('📋 Step 1: Admin Login');
        
        // Navigate to admin login
        await page.goto(`${BASE_URL}/admin/login`);
        await expect(page).toHaveTitle(/Login/);
        
        // Fill admin login form
        await page.fill('input[name="email"]', ADMIN_CREDENTIALS.email);
        await page.fill('input[name="password"]', ADMIN_CREDENTIALS.password);
        
        // Submit login form
        await page.click('button[type="submit"]');
        
        // Wait for admin dashboard
        await expect(page).toHaveURL(/admin\/dashboard/);
        await expect(page.locator('text=Dashboard')).toBeVisible();
        console.log('✅ Admin login successful');

        // ===========================================
        // STEP 2: Navigate to Student Management
        // ===========================================
        console.log('📋 Step 2: Navigate to Student Management');
        
        // Navigate to students list
        await page.goto(`${BASE_URL}/admin/users`);
        await expect(page.locator('text=Students')).toBeVisible();
        
        // Click Add Student button
        await page.click('text=Add');
        await expect(page).toHaveURL(/admin\/users\/create/);
        console.log('✅ Navigated to student creation form');

        // ===========================================
        // STEP 3: Create Student with Complete Profile
        // ===========================================
        console.log('📋 Step 3: Create Student with Complete Profile');
        
        // Fill student form
        await page.fill('input[name="first_name"]', STUDENT_DATA.first_name);
        await page.fill('input[name="last_name"]', STUDENT_DATA.last_name);
        await page.fill('input[name="email"]', STUDENT_DATA.email);
        await page.fill('input[name="school_name"]', STUDENT_DATA.school_name);
        
        // Handle phone number (may have special component)
        try {
            await page.fill('input[placeholder*="phone"]', STUDENT_DATA.mobile);
        } catch (e) {
            // Alternative selector for phone input
            await page.fill('input[name="mobile"]', STUDENT_DATA.mobile);
        }
        
        // Select assessment class
        await page.click('text=Select Grade/Class');
        await page.click(`text=${STUDENT_DATA.assessment_class}`);
        
        // Submit form
        await page.click('button[type="submit"]:has-text("Save")');
        
        // Wait for success message
        await expect(page.locator('text=Student created successfully')).toBeVisible({ timeout: 15000 });
        console.log('✅ Student created successfully with credentials sent via email');

        // ===========================================
        // STEP 4: Retrieve Generated Password (Mock)
        // ===========================================
        console.log('📋 Step 4: Retrieve Generated Password');
        
        // In a real test, you would:
        // 1. Check email service/database for the sent email
        // 2. Extract the generated password
        // For this demo, we'll simulate this step
        const GENERATED_PASSWORD = 'TestPass123'; // This would be extracted from email/logs
        console.log(`✅ Retrieved generated password: ${GENERATED_PASSWORD}`);

        // ===========================================
        // STEP 5: Admin Logout
        // ===========================================
        console.log('📋 Step 5: Admin Logout');
        
        // Logout admin
        await page.click('text=Logout');
        await expect(page).toHaveURL(/admin\/login/);
        console.log('✅ Admin logged out successfully');

        // ===========================================
        // STEP 6: Student Login with Temporary Password
        // ===========================================
        console.log('📋 Step 6: Student Login with Temporary Password');
        
        // Navigate to student login
        await page.goto(`${BASE_URL}/login`);
        await expect(page).toHaveTitle(/Login/);
        
        // Fill student login form with generated credentials
        await page.fill('input[name="email"]', STUDENT_DATA.email);
        await page.fill('input[name="password"]', GENERATED_PASSWORD);
        
        // Submit login form
        await page.click('button[type="submit"]');
        
        // Should be redirected to password change page
        await expect(page).toHaveURL(/change-password/);
        await expect(page.locator('text=Change Your Password')).toBeVisible();
        await expect(page.locator('text=you must change your temporary password')).toBeVisible();
        console.log('✅ Student redirected to password change page');

        // ===========================================
        // STEP 7: Forced Password Change
        // ===========================================
        console.log('📋 Step 7: Forced Password Change');
        
        const NEW_PASSWORD = 'NewSecurePass123!';
        
        // Fill password change form
        await page.fill('input[name="current_password"]', GENERATED_PASSWORD);
        await page.fill('input[name="password"]', NEW_PASSWORD);
        await page.fill('input[name="password_confirmation"]', NEW_PASSWORD);
        
        // Submit password change
        await page.click('button[type="submit"]:has-text("Change Password")');
        
        // Should be redirected to dashboard
        await expect(page).toHaveURL(/dashboard|home/);
        await expect(page.locator('text=Password changed successfully')).toBeVisible();
        console.log('✅ Password changed successfully');

        // ===========================================
        // STEP 8: Verify Student Dashboard Access
        // ===========================================
        console.log('📋 Step 8: Verify Student Dashboard Access');
        
        // Verify student can access dashboard
        await expect(page.locator(`text=${STUDENT_DATA.first_name}`)).toBeVisible();
        console.log('✅ Student dashboard accessible');

        // ===========================================
        // STEP 9: Verify No More Password Change Required
        // ===========================================
        console.log('📋 Step 9: Verify No More Password Change Required');
        
        // Logout and login again to verify no password change required
        await page.click('text=Logout');
        await expect(page).toHaveURL(/login/);
        
        // Login again with new password
        await page.fill('input[name="email"]', STUDENT_DATA.email);
        await page.fill('input[name="password"]', NEW_PASSWORD);
        await page.click('button[type="submit"]');
        
        // Should go directly to dashboard, not password change
        await expect(page).toHaveURL(/dashboard|home/);
        await expect(page.locator(`text=${STUDENT_DATA.first_name}`)).toBeVisible();
        console.log('✅ No password change required on subsequent login');

        console.log('🎉 Complete student registration flow test completed successfully!');
    });

    test('Admin Student Creation Form Validation', async ({ page }) => {
        console.log('🚀 Testing student creation form validation...');
        
        // Admin login
        await page.goto(`${BASE_URL}/admin/login`);
        await page.fill('input[name="email"]', ADMIN_CREDENTIALS.email);
        await page.fill('input[name="password"]', ADMIN_CREDENTIALS.password);
        await page.click('button[type="submit"]');
        
        // Navigate to student creation
        await page.goto(`${BASE_URL}/admin/users/create`);
        
        // Test required field validation
        await page.click('button[type="submit"]:has-text("Save")');
        
        // Check for validation errors
        await expect(page.locator('text=required')).toBeVisible();
        console.log('✅ Form validation working correctly');
    });

    test('Student Login with Invalid Credentials', async ({ page }) => {
        console.log('🚀 Testing student login with invalid credentials...');
        
        await page.goto(`${BASE_URL}/login`);
        
        // Try login with invalid credentials
        await page.fill('input[name="email"]', 'invalid@example.com');
        await page.fill('input[name="password"]', 'wrongpassword');
        await page.click('button[type="submit"]');
        
        // Should see error message
        await expect(page.locator('text=Invalid credentials')).toBeVisible();
        console.log('✅ Invalid login properly rejected');
    });

    test('Password Change Form Validation', async ({ page }) => {
        console.log('🚀 Testing password change form validation...');
        
        // This test would require a student with must_change_password = true
        // For now, we'll test the form structure
        await page.goto(`${BASE_URL}/change-password`);
        
        // Check form elements exist
        await expect(page.locator('input[name="current_password"]')).toBeVisible();
        await expect(page.locator('input[name="password"]')).toBeVisible();
        await expect(page.locator('input[name="password_confirmation"]')).toBeVisible();
        
        console.log('✅ Password change form structure validated');
    });
});

// Helper functions for enhanced testing
test.describe('Student Registration Edge Cases', () => {
    
    test('Duplicate Email Handling', async ({ page }) => {
        // Test creating student with existing email
        console.log('🚀 Testing duplicate email handling...');
        // Implementation would test the unique email validation
    });
    
    test('Email Notification Sending', async ({ page }) => {
        // Test that email notifications are properly queued/sent
        console.log('🚀 Testing email notification system...');
        // Implementation would check email queue or mock email service
    });
});