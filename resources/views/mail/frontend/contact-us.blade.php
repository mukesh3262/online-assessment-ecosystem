@extends('mail.frontend.layouts.email')

@section('content')

<tr>
    <td style=" padding:15px 0 0">
        <div style="text-align:left">
            Hello Admin,<br><br>
            <span style="display: block;">You have received a contact us message from {{ $name }} ({{ $email }}):</span>
        </div>
        <br>
        <span style="display: block;">{{ $msg }}</span>
        <br>
        <span style="display: block;">Thank you for choosing {{ config('app.name') }}!</span>
        <br>
        <span style="font-weight: 700;">{{ config('app.name') }} Team</span>
    </td>
</tr>
@endsection