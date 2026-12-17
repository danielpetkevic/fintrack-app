<?php

declare(strict_types=1);

require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/budgetValidation.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user = requireAuth($pdo);
$monthStart = budgetMonthStart($_GET['menuo'] ?? null);
$userId = (int) $user['id'];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare(
        'SELECT planuojamos_pajamos
         FROM menesio_planai
         WHERE naudotojo_id = :user_id AND menuo = :month'
    );
    $stmt->execute([
        'user_id' => $userId,
        'month' => $monthStart,
    ]);

    jsonResponse([
        'planuojamos_pajamos' => (string) ($stmt->fetchColumn() ?: '0.00'),
    ]);
}

requireMethod('PUT');
$input = readJsonInput();
$income = budgetAmount($input['planuojamos_pajamos'] ?? null, true);

$stmt = $pdo->prepare(
    'INSERT INTO menesio_planai
        (naudotojo_id, menuo, planuojamos_pajamos)
     VALUES
        (:user_id, :month, :income)
     ON DUPLICATE KEY UPDATE
        planuojamos_pajamos = VALUES(planuojamos_pajamos)'
);
$stmt->execute([
    'user_id' => $userId,
    'month' => $monthStart,
    'income' => $income,
]);

jsonResponse([
    'message' => 'Planuojamos pajamos išsaugotos.',
    'planuojamos_pajamos' => $income,
]);
