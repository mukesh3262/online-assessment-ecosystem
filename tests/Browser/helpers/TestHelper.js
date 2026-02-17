/**
 * Test Helper Utilities for Student Registration Flow
 */

class TestHelper {
  constructor(page) {
    this.page = page;
    this.baseURL = process.env.APP_URL || 'http://localhost:8080';
  }

  /**
   * Login as admin user
   */
  async loginAsAdmin(credentials = { email: 'admin@example.com', password: 'password' }) {
    console.log('🔐 Logging in as admin...');
    await this.page.goto(`${this.baseURL}/admin/login`);
    await this.page.fill('input[name="email"]', credentials.email);
    await this.page.fill('input[name="password"]', credentials.password);
    await this.page.click('button[type="submit"]');
    await this.page.waitForURL(/admin\/dashboard/);
    console.log('✅ Admin login successful');
  }

  /**
   * Login as student user
   */
  async loginAsStudent(credentials) {
    console.log('🔐 Logging in as student...');
    await this.page.goto(`${this.baseURL}/login`);
    await this.page.fill('input[name="email"]', credentials.email);
    await this.page.fill('input[name="password"]', credentials.password);
    await this.page.click('button[type="submit"]');
    console.log('✅ Student login submitted');
  }

  /**
   * Create a new student through admin interface
   */
  async createStudent(studentData) {
    console.log('👥 Creating new student...');
    
    // Navigate to student creation form
    await this.page.goto(`${this.baseURL}/admin/users/create`);
    
    // Fill out the form
    await this.page.fill('input[name="first_name"]', studentData.first_name);
    await this.page.fill('input[name="last_name"]', studentData.last_name);
    await this.page.fill('input[name="email"]', studentData.email);
    await this.page.fill('input[name="school_name"]', studentData.school_name);
    
    // Handle phone number
    try {
      await this.page.fill('input[placeholder*="phone"]', studentData.mobile);
    } catch (e) {
      await this.page.fill('input[name="mobile"]', studentData.mobile);
    }
    
    // Select assessment class
    if (studentData.assessment_class) {
      await this.page.click('[data-testid="assessment_class_select"]');
      await this.page.click(`text=${studentData.assessment_class}`);
    }
    
    // Submit form
    await this.page.click('button[type="submit"]:has-text("Save")');
    
    // Wait for success
    await this.page.waitForSelector('text=Student created successfully', { timeout: 15000 });
    console.log('✅ Student created successfully');
    
    return studentData;
  }

  /**
   * Change password during forced password change flow
   */
  async changePassword(currentPassword, newPassword) {
    console.log('🔑 Changing password...');
    
    await this.page.fill('input[name="current_password"]', currentPassword);
    await this.page.fill('input[name="password"]', newPassword);
    await this.page.fill('input[name="password_confirmation"]', newPassword);
    
    await this.page.click('button[type="submit"]:has-text("Change Password")');
    
    console.log('✅ Password change submitted');
  }

  /**
   * Logout current user
   */
  async logout() {
    console.log('🚪 Logging out...');
    try {
      await this.page.click('text=Logout');
      console.log('✅ Logout successful');
    } catch (e) {
      console.log('ℹ️  Logout button not found or already logged out');
    }
  }

  /**
   * Wait for navigation and verify URL
   */
  async waitForUrlChange(expectedPattern, timeout = 10000) {
    await this.page.waitForURL(expectedPattern, { timeout });
  }

  /**
   * Generate unique test data
   */
  generateStudentData(suffix = Date.now()) {
    return {
      first_name: `Test${suffix}`,
      last_name: `Student${suffix}`,
      email: `test.student.${suffix}@example.com`,
      mobile: `123456789${suffix.toString().slice(-1)}`,
      isd_code: '91',
      assessment_class: '10th Grade',
      school_name: `Test School ${suffix}`
    };
  }

  /**
   * Take screenshot for debugging
   */
  async takeScreenshot(name) {
    const timestamp = Date.now();
    const filename = `${name}_${timestamp}.png`;
    await this.page.screenshot({ path: `test-results/screenshots/${filename}`, fullPage: true });
    console.log(`📸 Screenshot saved: ${filename}`);
    return filename;
  }

  /**
   * Wait for element and verify visibility
   */
  async waitForAndVerifyElement(selector, timeout = 10000) {
    await this.page.waitForSelector(selector, { timeout });
    await expect(this.page.locator(selector)).toBeVisible();
  }

  /**
   * Clean up test data (if needed)
   */
  async cleanupTestData() {
    console.log('🧹 Cleaning up test data...');
    // Implementation would depend on your cleanup strategy
    // Could involve API calls or database operations
  }
}

module.exports = TestHelper;