<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\ContactUsRequest;
use App\Jobs\SendContactUsMail;
use App\Models\ContactUs;

class ContactUsController extends Controller
{
    public function index()
    {
        return inertia('Frontend/ContactUs/View',[
            'status' => session('status'),
        ]);
    }
    
    public function store(ContactUsRequest $request){
        ContactUs::create([
            'name' => $request->name,
            'email' => $request->email,
            'message' =>$request->message,
        ]);

        // Dispatch job instead of sending mail directly
        SendContactUsMail::dispatch($request->name, $request->email, $request->message);

        return redirect()->route('contact-us.index')->with('status', 'Your message has been successfully sent.');
    }
}
