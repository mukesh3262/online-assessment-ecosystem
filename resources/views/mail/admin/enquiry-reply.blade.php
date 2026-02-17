<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f9fafb;
            margin: 0;
            padding: 20px;
            color: #333;
        }
        .email-container {
            max-width: 800px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
        }
        .header {
            background-color: #003580;
            color: #ffffff;
            text-align: center;
            padding: 20px;
        }
        .header h1 {
            margin: 0;
            font-size: 22px;
        }
        .content {
            padding: 20px;
        }
        .section {
            margin-bottom: 20px;
        }
        .section h3 {
            margin: 0;
            font-size: 16px;
            color: #003580;
            margin-bottom: 10px;
        }
        .section .box {
            background-color: #f4f7fb;
            padding: 15px;
            border-radius: 5px;
            font-size: 14px;
            line-height: 1.5;
        }
        .cta {
            text-align: center;
            margin-top: 20px;
        }
        .cta a {
            display: inline-block;
            background-color: #003580;
            color: #ffffff;
            text-decoration: none;
            padding: 10px 20px;
            border-radius: 5px;
            font-size: 14px;
        }
        .cta a:hover {
            background-color: #00234d;
        }
        .footer {
            background-color: #f4f7fb;
            text-align: center;
            padding: 15px;
            font-size: 12px;
            color: #666;
        }
        .footer a {
            color: #003580;
            text-decoration: none;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="content">
            <p>Dear {{ $contact['name'] }},</p>
            <p>Thank you for contacting us. Below, you will find the details of your enquiry:</p>

            <div class="section">
                <h3>Your Enquiry</h3>
                <div class="box">
                    <p>{!!  $contact['message'] !!}</p>
                </div>
            </div>

            @if (isset($contact['notes']) && !empty($contact['notes']))
            <div class="section">
                <h3>Response</h3>
                <div class="box">
                    <p>{!! $contact['notes'] !!}</p>
                </div>
            </div>
            @endif

            <p>If you need further assistance, please feel free to reach out to us again. We’re always here to help!</p>

            <div class="cta">
                <a href="{{ route('contact-us.index') }}">Contact Support</a>
            </div>
        </div>
        <div class="footer">
            <p>© {{ config('app.name') }}. All rights reserved.</p>
            <p>Need more help? <a href="{{ route('contact-us.index') }}">Visit our support page</a>.</p>
        </div>
    </div>
</body>
</html>
