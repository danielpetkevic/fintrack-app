<?php

declare(strict_types=1);

require_once __DIR__ . '/../../middleware/auth.php';

$user = requireAuth($pdo);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['message' => 'Metodas neleidžiamas.']);
    exit;
}

$stmt = $pdo->query(
    'SELECT id, pavadinimas, tipas
     FROM kategorijos
     WHERE aktyvi = 1
     ORDER BY tipas, pavadinimas'
);

echo json_encode([
    'categories' => $stmt->fetchAll()
], JSON_UNESCAPED_UNICODE);
