<?php

declare(strict_types=1);

require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/budgetValidation.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('GET');
$user = requireAuth($pdo);
$monthStart = budgetMonthStart($_GET['menuo'] ?? null);
$month = new DateTimeImmutable($monthStart);
$nextMonthStart = $month->modify('+1 month')->format('Y-m-d');
$previousMonthStart = $month->modify('-1 month')->format('Y-m-d');
$userId = (int) $user['id'];

$stmt = $pdo->prepare(
    'SELECT
        c.id AS kategorijos_id,
        c.pavadinimas,
        c.aktyvi,
        b.id AS biudzeto_id,
        b.limitas,
        COALESCE(current_month.isleista, 0.00) AS isleista,
        COALESCE(previous_month.isleista, 0.00) AS praeita_menesi_isleista
     FROM kategorijos c
     LEFT JOIN biudzetai b
        ON b.kategorijos_id = c.id
        AND b.naudotojo_id = :budget_user_id
        AND b.menuo = :budget_month
     LEFT JOIN (
        SELECT o.kategorijos_id, SUM(o.suma) AS isleista
        FROM operacijos o
        WHERE o.naudotojo_id = :current_user_id
            AND o.data >= :current_month_start
            AND o.data < :next_month_start
        GROUP BY o.kategorijos_id
     ) current_month ON current_month.kategorijos_id = c.id
     LEFT JOIN (
        SELECT o.kategorijos_id, SUM(o.suma) AS isleista
        FROM operacijos o
        WHERE o.naudotojo_id = :previous_user_id
            AND o.data >= :previous_month_start
            AND o.data < :current_month_start_for_previous
        GROUP BY o.kategorijos_id
     ) previous_month ON previous_month.kategorijos_id = c.id
     WHERE c.tipas = :expense_type
        AND (
            c.aktyvi = 1
            OR b.id IS NOT NULL
            OR current_month.kategorijos_id IS NOT NULL
            OR previous_month.kategorijos_id IS NOT NULL
        )
     ORDER BY c.pavadinimas'
);
$stmt->execute([
    'budget_user_id' => $userId,
    'budget_month' => $monthStart,
    'current_user_id' => $userId,
    'current_month_start' => $monthStart,
    'next_month_start' => $nextMonthStart,
    'previous_user_id' => $userId,
    'previous_month_start' => $previousMonthStart,
    'current_month_start_for_previous' => $monthStart,
    'expense_type' => 'islaidos',
]);
$categories = array_map(
    static function (array $category): array {
        return [
            'kategorijos_id' => (int) $category['kategorijos_id'],
            'pavadinimas' => $category['pavadinimas'],
            'aktyvi' => (int) $category['aktyvi'],
            'biudzeto_id' => $category['biudzeto_id'] === null
                ? null
                : (int) $category['biudzeto_id'],
            'limitas' => $category['limitas'] === null
                ? null
                : (string) $category['limitas'],
            'isleista' => (string) $category['isleista'],
            'praeita_menesi_isleista' => (string) $category['praeita_menesi_isleista'],
        ];
    },
    $stmt->fetchAll()
);

$stmt = $pdo->prepare(
    'SELECT COALESCE(SUM(b.limitas), 0.00)
     FROM biudzetai b
     JOIN kategorijos c ON c.id = b.kategorijos_id
     WHERE b.naudotojo_id = :user_id
        AND b.menuo = :month
        AND c.tipas = :expense_type'
);
$stmt->execute([
    'user_id' => $userId,
    'month' => $monthStart,
    'expense_type' => 'islaidos',
]);
$totalLimit = (string) $stmt->fetchColumn();

$stmt = $pdo->prepare(
    'SELECT COALESCE(SUM(o.suma), 0.00)
     FROM operacijos o
     JOIN kategorijos c ON c.id = o.kategorijos_id
     WHERE o.naudotojo_id = :user_id
        AND c.tipas = :expense_type
        AND o.data >= :month_start
        AND o.data < :next_month_start'
);
$stmt->execute([
    'user_id' => $userId,
    'expense_type' => 'islaidos',
    'month_start' => $monthStart,
    'next_month_start' => $nextMonthStart,
]);
$totalSpent = (string) $stmt->fetchColumn();

$stmt = $pdo->prepare(
    'SELECT COALESCE(SUM(o.suma), 0.00)
     FROM operacijos o
     JOIN kategorijos c ON c.id = o.kategorijos_id
     WHERE o.naudotojo_id = :user_id
        AND c.tipas = :expense_type
        AND o.data >= :previous_month_start
        AND o.data < :month_start'
);
$stmt->execute([
    'user_id' => $userId,
    'expense_type' => 'islaidos',
    'previous_month_start' => $previousMonthStart,
    'month_start' => $monthStart,
]);

jsonResponse([
    'categories' => $categories,
    'total_limit' => $totalLimit,
    'total_spent' => $totalSpent,
    'total_previous_month_spent' => (string) $stmt->fetchColumn(),
]);
