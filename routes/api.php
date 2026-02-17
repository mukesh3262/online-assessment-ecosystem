<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/refresh-csrf', function () {
    return response()->json(['csrf_token' => csrf_token()]);
});