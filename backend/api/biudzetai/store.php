<?php

declare(strict_types=1);

require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/budgetValidation.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('POST');
$user = requireAuth($pdo);
$monthStart = budgetMonthStart($_GET['menuo'] ?? null);
$input = readJsonInput();
$categoryId = expenseCategoryId($pdo, $input['kategorijos_id'] ?? null);
$amount = budgetAmount($input['limitas'] ?? null);

try {
    $stmt = $pdo->prepare(
        'INSERT INTO biudzetai
            (naudotojo_id, kategorijos_id, menuo, limitas)
         VALUES
            (:user_id, :category_id, :month, :amount)'
    );
    $stmt->execute([
        'user_id' => (int) $user['id'],
        'category_id' => $categoryId,
        'month' => $monthStart,
        'amount' => $amount,
    ]);
} catch (PDOException $error) {
    if ($error->getCode() === '23000') {
        jsonError(409, 'Šiai kategorijai jau nustatytas šio mėnesio limitas.');
    }

    throw $error;
}

jsonResponse([
    'message' => 'Biudžeto limitas nustatytas.',
    'id' => (int) $pdo->lastInsertId(),
], 201);
