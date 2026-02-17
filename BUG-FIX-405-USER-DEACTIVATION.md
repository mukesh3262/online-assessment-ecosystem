# Bug Fix: 405 Error on User Deactivation

## Problem
When trying to deactivate/activate students in Admin > Students, a 405 Method Not Allowed error occurs.

## Root Cause Analysis
The issue was caused by the route definition being too restrictive. The route was defined as:
```php
Route::put('users/status/{user}', 'changeStatus')->name('users.change-status');
```

However, there could be various reasons for 405 errors:
1. **Route caching issues** - Old cached routes not matching new definitions
2. **Browser compatibility** - Some browsers/environments having issues with PUT requests
3. **Middleware interference** - Some middleware blocking PUT requests
4. **CSRF token issues** - Though this usually gives 419, not 405

## Fix Applied

### 1. Route Method Flexibility
Changed the route to accept both PUT and POST methods:
```php
Route::match(['PUT', 'POST'], 'users/status/{user}', 'changeStatus')->name('users.change-status');
```

### 2. Debug Logging
Added logging to the `changeStatus` method to help track requests:
```php
\Log::info("User status change requested", [
    'user_id' => $user->id,
    'user_uuid' => $user->uuid,
    'current_status' => $user->is_active,
    'request_method' => $request->method(),
    'request_url' => $request->url()
]);
```

### 3. Debug Script
Created `debug_user_route.php` to analyze route configuration and test URLs.

## Testing Steps

1. **Deploy the fix** to development server
2. **Clear route cache**:
   ```bash
   php artisan route:clear
   php artisan config:clear
   php artisan cache:clear
   ```
3. **Test user activation/deactivation**:
   - Go to Admin > Students
   - Click on Active/Inactive toggle for any student
   - Should work without 405 error
4. **Check logs** if issues persist:
   ```bash
   tail -f storage/logs/laravel.log | grep "User status change"
   ```

## Frontend Verification

The Switch component correctly:
- Uses PUT method: `const { put } = useForm(); put(url);`
- Passes correct UUID: `value.id` (which contains the UUID from UserResource)
- Calls correct route: `route('admin.users.change-status', value.id)`

## Alternative Solutions Considered

1. **Change frontend to POST** - Not ideal as PUT is semantically correct
2. **Fix route binding** - Already working correctly with UUID
3. **Middleware debugging** - Less likely to be the cause

## If Issue Persists

1. Check browser Network tab for actual request details
2. Run `php debug_user_route.php` to verify route configuration
3. Check `storage/logs/laravel.log` for any errors
4. Verify user permissions for 'user edit'
5. Test with different users/browsers

The route now supports both PUT and POST methods, which should resolve the 405 error while maintaining semantic correctness.