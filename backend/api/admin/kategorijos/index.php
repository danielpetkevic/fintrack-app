<?php

declare(strict_types=1);

require_once __DIR__ . '/../../../middleware/admin.php';

requireAdmin($pdo);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode([
        'message' => 'Metodas neleidžiamas.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$stmt = $pdo->query(
    'SELECT id, pavadinimas, tipas, aktyvi
     FROM kategorijos
     ORDER BY tipas, pavadinimas'
);

echo json_encode([
    'categories' => $stmt->fetchAll()
], JSON_UNESCAPED_UNICODE);
