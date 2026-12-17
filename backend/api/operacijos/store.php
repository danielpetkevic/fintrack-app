<?php

declare(strict_types=1);

require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/validation.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('POST');
$user = requireAuth($pdo);
$data = validateOperationInput($pdo, readJsonInput());

$stmt = $pdo->prepare(
    'INSERT INTO operacijos
        (naudotojo_id, kategorijos_id, suma, data, aprasymas)
     VALUES
        (:user_id, :category_id, :amount, :date, :description)'
);
$stmt->execute([
    'user_id' => (int) $user['id'],
    'category_id' => $data['kategorijos_id'],
    'amount' => $data['suma'],
    'date' => $data['data'],
    'description' => $data['aprasymas'],
]);

jsonResponse([
    'message' => 'Operacija sėkmingai pridėta.',
    'id' => (int) $pdo->lastInsertId(),
], 201);
