<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../helpers/response.php';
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

    '/kategorijos' => '../api/kategorijos/index.php',
    '/suvestine' => '../api/suvestine/index.php',
];

if ($path === '/operacijos') {
    $operationRoutes = [
        'GET' => '../api/operacijos/index.php',
        'POST' => '../api/operacijos/store.php',
        'PUT' => '../api/operacijos/update.php',
        'DELETE' => '../api/operacijos/delete.php',
    ];

    if (!isset($operationRoutes[$_SERVER['REQUEST_METHOD']])) {
        header('Allow: GET, POST, PUT, DELETE');
        jsonError(405, 'Metodas neleidžiamas.');
    }

    require __DIR__ . '/' . $operationRoutes[$_SERVER['REQUEST_METHOD']];
    exit;
}

if (!isset($routes[$path])) {
    jsonResponse([
        'message' => 'Route not found',
    ], 404);
}

require __DIR__ . '/' . $routes[$path];
