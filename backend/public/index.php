<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/session.php';
require_once __DIR__ . '/../config/database.php';

$path = parse_url(
    $_SERVER['REQUEST_URI'],
    PHP_URL_PATH
);

$routes = [
    '/auth/login' => '../api/auth/login.php',
    '/auth/register' => '../api/auth/register.php',
    '/auth/me' => '../api/auth/me.php',
    '/auth/logout' => '../api/auth/logout.php',
];

if (!isset($routes[$path])) {
    http_response_code(404);

    echo json_encode([
        'message' => 'Route not found',
    ]);

    exit;
}

require __DIR__ . '/' . $routes[$path];
