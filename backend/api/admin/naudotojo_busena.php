<?php

declare(strict_types=1);

require_once __DIR__ . '/../../middleware/admin.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PATCH') {
    http_response_code(405);
    echo json_encode([
        'message' => 'Metodas neleidžiamas.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$admin = requireAdmin($pdo);

$input = json_decode(
    file_get_contents('php://input'),
    true
);

$id = filter_var(
    $input['id'] ?? null,
    FILTER_VALIDATE_INT
);

$active = $input['aktyvus'] ?? null;

if (
    !$id ||
    $id < 1 ||
    !is_bool($active)
) {
    http_response_code(422);
    echo json_encode([
        'message' => 'Neteisingi duomenys.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($id === (int) $admin['id']) {
    http_response_code(403);
    echo json_encode([
        'message' => 'Negalite blokuoti savo paskyros.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$stmt = $pdo->prepare(
    'UPDATE naudotojai
     SET aktyvus = :active
     WHERE id = :id
       AND vaidmuo = :role'
);

$stmt->execute([
    'active' => (int) $active,
    'id' => $id,
    'role' => 'naudotojas'
]);

if ($stmt->rowCount() === 0) {
    $check = $pdo->prepare(
        'SELECT id, aktyvus FROM naudotojai
         WHERE id = :id AND vaidmuo = :role'
    );
    $check->execute([
        'id' => $id,
        'role' => 'naudotojas'
    ]);
    $existing = $check->fetch();

    if (!$existing) {
        http_response_code(404);
        echo json_encode([
            'message' => 'Naudotojas nerastas.'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }
}

echo json_encode([
    'message' => $active
        ? 'Paskyra aktyvuota.'
        : 'Paskyra užblokuota.'
], JSON_UNESCAPED_UNICODE);
