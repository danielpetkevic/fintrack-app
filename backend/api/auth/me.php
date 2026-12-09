<?php

declare(strict_types=1);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['message' => 'Method not allowed']);
    exit;
}

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['message' => 'Unauthenticated']);
    exit;
}

$stmt = $pdo->prepare(
    'SELECT id, vardas, el_pastas, vaidmuo
     FROM naudotojai
     WHERE id = :id AND aktyvus = 1'
);

$stmt->execute(['id' => $_SESSION['user_id']]);
$user = $stmt->fetch();

if (!$user) {
    $_SESSION = [];
    session_destroy();

    http_response_code(401);
    echo json_encode(['message' => 'Unauthenticated']);
    exit;
}

echo json_encode([
    'user' => [
        'id' => (int) $user['id'],
        'name' => $user['vardas'],
        'email' => $user['el_pastas'],
        'role' => $user['vaidmuo'],
    ],
]);
