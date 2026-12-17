<?php

declare(strict_types=1);

require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/budgetValidation.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('PUT');
$user = requireAuth($pdo);
$id = budgetId();

$stmt = $pdo->prepare(
    'SELECT id
     FROM biudzetai
     WHERE id = :id AND naudotojo_id = :user_id'
);
$stmt->execute([
    'id' => $id,
    'user_id' => (int) $user['id'],
]);

$budget = $stmt->fetch();

if (!$budget) {
    jsonError(404, 'Biudžetas nerastas.');
}

$input = readJsonInput();
$rawCategoryId = $input['kategorijos_id'] ?? null;
$categoryId = expenseCategoryId($pdo, $rawCategoryId);
$amount = budgetAmount($input['limitas'] ?? null);

try {
    $stmt = $pdo->prepare(
        'UPDATE biudzetai
         SET kategorijos_id = :category_id, limitas = :amount
         WHERE id = :id AND naudotojo_id = :user_id'
    );
    $stmt->execute([
        'category_id' => $categoryId,
        'amount' => $amount,
        'id' => $id,
        'user_id' => (int) $user['id'],
    ]);
} catch (PDOException $error) {
    if ($error->getCode() === '23000') {
        jsonError(409, 'Šiai kategorijai jau nustatytas šio mėnesio limitas.');
    }

    throw $error;
}

jsonResponse(['message' => 'Biudžeto limitas atnaujintas.']);
