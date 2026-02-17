<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\ContentPage;

class ContentPageController extends Controller
{
    public function privacyPolicy()
    {
        $data = ContentPage::where('slug', 'privacy-policy')->first();
        return inertia(
            'Frontend/PrivacyPolicy/View',
            ['data' => $data]
        );
    }

    public function termsAndConditions()
    {
        $data = ContentPage::where('slug', 'terms-conditions')->first();
        return inertia(
            'Frontend/TermsAndConditions/View',
            ['data' => $data]
        );
    }
}
