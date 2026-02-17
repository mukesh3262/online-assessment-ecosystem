<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use Illuminate\Http\Request;

class FAQController extends Controller
{
    public function index(){
        $FAQs = Faq::active()->get();
        return inertia('Frontend/Faqs/View',[
            'FAQs' => $FAQs
        ]);
    }
}
