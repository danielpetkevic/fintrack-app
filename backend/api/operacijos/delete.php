<?php

declare(strict_types=1);

require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/validation.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('DELETE');
$user = requireAuth($pdo);
$id = requireOperationId();

$stmt = $pdo->prepare(
    'DELETE FROM operacijos
     WHERE id = :id AND naudotojo_id = :user_id'
);
$stmt->execute([
    'id' => $id,
    'user_id' => (int) $user['id'],
]);

if ($stmt->rowCount() === 0) {
    jsonError(404, 'Operacija nerasta.');
}

jsonResponse([
    'message' => 'Operacija sėkmingai ištrinta.',
]);
