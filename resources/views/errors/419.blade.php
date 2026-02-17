<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Session Expired</title>
    <style>
        body {
            font-family: 'Public Sans', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
            padding: 0;
        }
        .container {
            background: white;
            border-radius: 10px;
            padding: 40px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.1);
            text-align: center;
            max-width: 500px;
            width: 90%;
        }
        h1 {
            color: #333;
            font-size: 48px;
            margin: 0 0 20px;
            font-weight: 700;
        }
        h2 {
            color: #666;
            font-size: 24px;
            margin: 0 0 30px;
            font-weight: 400;
        }
        p {
            color: #888;
            font-size: 16px;
            line-height: 1.6;
            margin: 0 0 30px;
        }
        .btn {
            display: inline-block;
            padding: 12px 30px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-size: 16px;
            font-weight: 500;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(102,126,234,0.4);
        }
        .icon {
            font-size: 80px;
            margin: 0 0 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="icon">⏱️</div>
        <h1>419</h1>
        <h2>Session Expired</h2>
        <p>Your session has expired due to inactivity. This is a security measure to protect your account. Please refresh the page to continue.</p>
        <a href="javascript:window.location.reload()" class="btn">Refresh Page</a>
    </div>
</body>
</html>