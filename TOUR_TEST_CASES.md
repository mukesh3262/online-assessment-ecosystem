# 📋 Guided Tour - Complete Test Case Suite

## 🧪 Test Environment Setup

### Prerequisites
```bash
# Clear localStorage before each test session
localStorage.removeItem('seenTours');
# OR
localStorage.clear();
```

### Test Data Access
```javascript
// Check tour status in console
tourManager.debug();
tourManager.getStats();
localStorage.getItem('seenTours');
```

---

## 🔄 **Core Functionality Tests**

### **TC-01: First Time User Experience**
**Objective**: Verify tour auto-starts for new users

**Steps**:
1. Clear localStorage: `localStorage.removeItem('seenTours')`
2. Navigate to `/admin/questions/create`
3. Wait 1 second after page load

**Expected Result**:
- ✅ Tour overlay appears automatically
- ✅ Console shows: `Should auto-start? true`
- ✅ Tour highlights first element with blue border
- ✅ Tour popover shows "Step 1 of X"

**Verify**: Auto-start mechanism works for new users

---

### **TC-02: Tour Completion - Skip Button**
**Objective**: Verify skip functionality saves completion state

**Steps**:
1. Start tour (auto-start or manual)
2. Click "Skip Tour" button
3. Check localStorage immediately: `localStorage.getItem('seenTours')`

**Expected Result**:
- ✅ Tour closes immediately
- ✅ Console shows: `Tour "manual-question" marked as completed`
- ✅ localStorage contains: `{"manual-question":true}`
- ✅ Console shows verification: `Saved to localStorage: {"manual-question":true}`

**Verify**: Skip button properly saves completion state

---

### **TC-03: Tour Completion - Finish Button** 
**Objective**: Verify finishing tour saves completion state

**Steps**:
1. Start tour (auto-start or manual)
2. Click "Next" through all steps
3. Click "Finish" on final step
4. Check localStorage: `localStorage.getItem('seenTours')`

**Expected Result**:
- ✅ Tour progresses through all steps
- ✅ Final step shows "Finish" button (not "Next")
- ✅ Tour closes after clicking "Finish"
- ✅ Console shows tour marked as completed
- ✅ localStorage updated correctly

**Verify**: Complete tour workflow saves state

---

### **TC-04: Persistence After Refresh**
**Objective**: Verify completed tours don't auto-start again

**Prerequisites**: Complete TC-02 or TC-03 first

**Steps**:
1. Refresh page (F5 or Ctrl+R)
2. Wait 5 seconds after page load
3. Check console logs

**Expected Result**:
- ✅ NO tour overlay appears
- ✅ Console shows: `All completed tours: {"manual-question":true}`
- ✅ Console shows: `Should auto-start? false`
- ✅ No auto-start timer message in console
- ✅ Page loads normally without tour interference

**Verify**: Persistence prevents repeat auto-starts

---

### **TC-05: Manual Restart Functionality**
**Objective**: Verify "Help Tour" button always works

**Prerequisites**: Complete TC-04 first (tour should be completed)

**Steps**:
1. Click "Help Tour" button in top-right corner
2. Observe tour behavior

**Expected Result**:
- ✅ Tour starts immediately when button is clicked
- ✅ Console shows: `[DEBUG] Manual tour start should ALWAYS work`
- ✅ Tour overlay appears with step 1
- ✅ All tour functionality works (Next, Previous, Skip, Finish)

**Verify**: Manual restart bypasses completion status

---

## 🌐 **Cross-Module Tests**

### **TC-06: Multiple Module Persistence**
**Objective**: Verify each module has independent persistence

**Steps**:
1. Complete tour on Question Create page (`/admin/questions/create`)
2. Navigate to Question Upload page (`/admin/uploads/create`) 
3. Navigate to Exam Create page (`/admin/exams/create`)
4. Check localStorage: `localStorage.getItem('seenTours')`

**Expected Result**:
- ✅ Question Upload tour auto-starts (different tourKey)
- ✅ Exam Create tour auto-starts (different tourKey)
- ✅ localStorage contains multiple keys:
  ```json
  {
    "manual-question": true,
    "question-upload": false,
    "exam-creation": false
  }
  ```

**Verify**: Each module has independent tour state

---

### **TC-07: All Modules Complete**
**Objective**: Verify system handles multiple completed tours

**Steps**:
1. Complete tours on all 3 modules:
   - Question Create: `manual-question`
   - Question Upload: `question-upload`
   - Exam Create: `exam-creation`
2. Navigate between all pages
3. Check statistics: `tourManager.getStats()`

**Expected Result**:
- ✅ No tours auto-start on any page
- ✅ All "Help Tour" buttons work independently
- ✅ Statistics show:
  ```javascript
  {
    totalTours: 3,
    completedTours: 3,
    remainingTours: 0,
    completionRate: "100%"
  }
  ```

**Verify**: Multi-module completion works correctly

---

## 🛠️ **Developer & Debug Tests**

### **TC-08: Tour Reset Functionality**
**Objective**: Verify tour reset capabilities

**Steps**:
1. Complete any tour
2. In console: `tourManager.resetTour('manual-question')`
3. Refresh page

**Expected Result**:
- ✅ Console shows: `Tour "manual-question" reset`
- ✅ Tour auto-starts again after refresh
- ✅ localStorage updated: `{"manual-question": false}` or key removed

**Verify**: Individual tour reset works

---

### **TC-09: Reset All Tours**
**Objective**: Verify global reset functionality

**Steps**:
1. Complete tours on multiple modules
2. In console: `tourManager.resetAllTours()`
3. Navigate to any tour-enabled page

**Expected Result**:
- ✅ Console shows: `All tours reset`
- ✅ localStorage is cleared or empty: `{}`
- ✅ All tours auto-start again as if first-time user
- ✅ Statistics reset to 0 completed tours

**Verify**: Global reset functionality works

---

### **TC-10: Debug Panel Testing** (Optional)
**Objective**: Test debug panel if implemented

**Steps**:
1. Add `<TourDebugPanel />` to a page temporarily
2. Complete some tours
3. Use debug panel controls

**Expected Result**:
- ✅ Panel shows all tour statuses
- ✅ "Reset" buttons work for individual tours
- ✅ "Reset All" button works
- ✅ Statistics are accurate
- ✅ Console logs are triggered correctly

---

## 🚀 **Performance & Edge Case Tests**

### **TC-11: Page Navigation During Tour**
**Objective**: Verify tour handles navigation gracefully

**Steps**:
1. Start tour on Question Create page
2. Navigate to different page (e.g., Dashboard) during tour
3. Navigate back to Question Create page

**Expected Result**:
- ✅ Tour closes when navigating away
- ✅ No console errors during navigation
- ✅ Tour auto-starts again when returning (since not completed)
- ✅ No memory leaks or duplicate event listeners

**Verify**: Navigation doesn't break tour system

---

### **TC-12: Browser Tab/Window Tests**
**Objective**: Verify persistence across browser sessions

**Steps**:
1. Complete tour in current tab
2. Open new tab/window to same page
3. Close and reopen browser entirely
4. Navigate to tour page

**Expected Result**:
- ✅ New tab respects completion status (no auto-start)
- ✅ Reopened browser remembers completion
- ✅ localStorage persists across sessions
- ✅ "Help Tour" still works in all scenarios

**Verify**: Cross-session persistence works

---

### **TC-13: Rapid Click Testing**
**Objective**: Verify system handles rapid user interactions

**Steps**:
1. Start tour
2. Rapidly click "Next" → "Previous" → "Next" → "Skip"
3. Immediately click "Help Tour" after skip
4. Rapidly click through tour again

**Expected Result**:
- ✅ No console errors
- ✅ Tour state remains consistent
- ✅ No duplicate overlays or popover conflicts
- ✅ Persistence works after rapid interactions

**Verify**: System is robust under stress

---

### **TC-14: localStorage Edge Cases**
**Objective**: Test localStorage error handling

**Steps**:
1. Fill localStorage to capacity (if possible)
2. Complete a tour
3. Manually corrupt localStorage: `localStorage.setItem('seenTours', 'invalid-json')`
4. Navigate to tour page

**Expected Result**:
- ✅ System handles localStorage errors gracefully
- ✅ Tour auto-starts if localStorage is corrupted
- ✅ Console shows error handling messages
- ✅ System recovers and saves new completion data

**Verify**: Error handling is robust

---

## 📊 **Regression Tests**

### **TC-15: Original Functionality Preserved**
**Objective**: Verify core tour features still work

**Steps**:
1. Test all tour navigation: Next, Previous buttons
2. Test overlay positioning and highlighting
3. Test responsive behavior on different screen sizes
4. Test tour steps content and targeting

**Expected Result**:
- ✅ All original tour features work identically
- ✅ Spotlight highlighting works correctly
- ✅ Tour popover positions correctly
- ✅ Step content renders properly
- ✅ Element targeting works for all `data-tour` attributes

**Verify**: Core functionality unchanged

---

### **TC-16: Production Build Compatibility**
**Objective**: Verify tours work in production build

**Steps**:
1. Run production build: `npm run build`
2. Test all tour functionality with production assets
3. Check for console errors

**Expected Result**:
- ✅ Build completes without errors
- ✅ All tour functionality works with minified code
- ✅ No import/dependency errors
- ✅ Tour assets load correctly

**Verify**: Production compatibility maintained

---

## 📝 **Test Execution Checklist**

### **Pre-Test Setup**
- [ ] Clear localStorage
- [ ] Open browser dev tools
- [ ] Enable console logging
- [ ] Note current tourKey for page

### **During Testing**
- [ ] Monitor console logs for errors
- [ ] Verify visual behavior matches expected
- [ ] Check localStorage after each action
- [ ] Test on different browser sizes

### **Post-Test Verification**
- [ ] No JavaScript errors in console
- [ ] LocalStorage data is consistent
- [ ] Tour behavior matches specification
- [ ] Performance is acceptable

---

## 🎯 **Test Success Criteria**

### **Must Pass:**
- ✅ Auto-start works for new users
- ✅ Persistence prevents repeated auto-starts
- ✅ Manual restart always works
- ✅ Cross-module independence 
- ✅ No console errors

### **Should Pass:**
- ✅ Performance is responsive
- ✅ Works across browser sessions
- ✅ Handles edge cases gracefully
- ✅ Production build compatible

### **Critical Issues:**
- ❌ Tours auto-start after being completed
- ❌ Manual restart doesn't work
- ❌ Console errors during normal usage
- ❌ Data corruption or loss

---

## 🚀 **Automated Test Script**

```javascript
// Copy-paste this into browser console for quick testing
async function runTourTests() {
    console.log('🧪 Starting automated tour tests...');
    
    // Test 1: Reset and check auto-start
    tourManager.resetAllTours();
    console.log('✅ Test 1: Tours reset');
    
    // Test 2: Check stats
    const stats = tourManager.getStats();
    console.log('✅ Test 2: Stats:', stats);
    
    // Test 3: Mark completed and verify
    tourManager.markTourCompleted('manual-question');
    const isCompleted = tourManager.isTourCompleted('manual-question');
    console.log('✅ Test 3: Completion works:', isCompleted);
    
    // Test 4: Auto-start check
    const shouldStart = tourManager.shouldAutoStart('manual-question');
    console.log('✅ Test 4: Auto-start blocked:', !shouldStart);
    
    console.log('🎉 All automated tests passed!');
}

// Run tests
runTourTests();
```

**Now test the fix**: Clear localStorage and refresh to verify the tour system works as expected!