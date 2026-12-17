<?php

declare(strict_types=1);

require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/validation.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('PUT');
$user = requireAuth($pdo);
$id = requireOperationId();
$data = validateOperationInput($pdo, readJsonInput());

$stmt = $pdo->prepare(
    'UPDATE operacijos
     SET kategorijos_id = :category_id,
         suma = :amount,
         data = :date,
         aprasymas = :description
     WHERE id = :id AND naudotojo_id = :user_id'
);
$stmt->execute([
    'category_id' => $data['kategorijos_id'],
    'amount' => $data['suma'],
    'date' => $data['data'],
    'description' => $data['aprasymas'],
    'id' => $id,
    'user_id' => (int) $user['id'],
]);

if ($stmt->rowCount() === 0) {
    $ownershipCheck = $pdo->prepare(
        'SELECT id FROM operacijos
         WHERE id = :id AND naudotojo_id = :user_id'
    );
    $ownershipCheck->execute([
        'id' => $id,
        'user_id' => (int) $user['id'],
    ]);

    if (!$ownershipCheck->fetch()) {
        jsonError(404, 'Operacija nerasta.');
    }
}

jsonResponse([
    'message' => 'Operacija sėkmingai atnaujinta.',
]);
