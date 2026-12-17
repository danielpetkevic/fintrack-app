<?php

declare(strict_types=1);

require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/budgetValidation.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('DELETE');
$user = requireAuth($pdo);
$id = budgetId();

$stmt = $pdo->prepare(
    'DELETE FROM biudzetai
     WHERE id = :id AND naudotojo_id = :user_id'
);
$stmt->execute([
    'id' => $id,
    'user_id' => (int) $user['id'],
]);

if ($stmt->rowCount() === 0) {
    jsonError(404, 'Biudžetas nerastas.');
}

jsonResponse(['message' => 'Biudžeto limitas pašalintas.']);
