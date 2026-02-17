<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class BlacklistedDomain implements ValidationRule
{
    /**
     * List of blacklisted domains.
     *
     * @var array
     */
    protected $blacklistedDomains = [
        'mailinator.com',
        '10minutemail.com',
        'guerrillamail.com',
        'temp-mail.org',
        'maildrop.cc',
        'throwawaymail.com',
        'yopmail.com',
    ];

    /**
     * Run the validation rule.
     *
     * @param  \Closure(string): \Illuminate\Translation\PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $domain = substr(strrchr($value, '@'), 1);

        if (in_array($domain, $this->blacklistedDomains)) {
            $fail('auth.blacklisted_email_domain')->translate();
        }
    }
}
