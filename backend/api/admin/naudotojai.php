<?php

declare(strict_types=1);

require_once __DIR__ . '/../../middleware/admin.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode([
        'message' => 'Metodas neleidžiamas.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

requireAdmin($pdo);

$stmt = $pdo->query(
    'SELECT id, vardas, el_pastas, vaidmuo, aktyvus
     FROM naudotojai
     ORDER BY id DESC'
);

echo json_encode([
    'users' => $stmt->fetchAll()
], JSON_UNESCAPED_UNICODE);
