<?php

declare(strict_types=1);

require_once __DIR__ . '/../../middleware/auth.php';

$user = requireAuth($pdo);
requireMethod('GET');

$month = $_GET['menuo'] ?? date('Y-m');

if (
    !is_string($month)
    || !preg_match('/^\d{4}-(0[1-9]|1[0-2])$/D', $month)
) {
    jsonError(422, 'Neteisingas mėnesio formatas.');
}

$selectedMonth = DateTimeImmutable::createFromFormat(
    '!Y-m-d',
    $month . '-01'
);

if (
    $selectedMonth === false
    || $selectedMonth->format('Y-m') !== $month
) {
    jsonError(422, 'Neteisingas mėnesio formatas.');
}

$dateFrom = $selectedMonth->modify('-11 months');
$dateTo = $selectedMonth->modify('+1 month');
$travel = [];
$investments = [];

for ($cursor = $dateFrom; $cursor < $dateTo; $cursor = $cursor->modify('+1 month')) {
    $period = $cursor->format('Y-m');
    $travel[$period] = 0.0;
    $investments[$period] = 0.0;
}

$stmt = $pdo->prepare(
    "SELECT
        DATE_FORMAT(o.data, '%Y-%m') AS month,
        k.pavadinimas AS category,
        SUM(o.suma) AS amount
     FROM operacijos o
     INNER JOIN kategorijos k
        ON o.kategorijos_id = k.id
     WHERE o.naudotojo_id = :user_id
       AND k.tipas = 'islaidos'
       AND k.pavadinimas IN (:travel_category, :investment_category)
       AND o.data >= :date_from
       AND o.data < :date_to
     GROUP BY DATE_FORMAT(o.data, '%Y-%m'), k.pavadinimas
     ORDER BY month ASC, k.pavadinimas ASC"
);

$stmt->execute([
    'user_id' => (int) $user['id'],
    'travel_category' => 'Kelionės',
    'investment_category' => 'Investicijos',
    'date_from' => $dateFrom->format('Y-m-d'),
    'date_to' => $dateTo->format('Y-m-d'),
]);

foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
    $period = (string) $row['month'];
    $amount = round((float) $row['amount'], 2);

    if ($row['category'] === 'Kelionės' && array_key_exists($period, $travel)) {
        $travel[$period] = $amount;
    } elseif (
        $row['category'] === 'Investicijos'
        && array_key_exists($period, $investments)
    ) {
        $investments[$period] = $amount;
    }
}

jsonResponse([
    'travel' => array_map(
        static fn (string $month, float $amount): array => [
            'month' => $month,
            'amount' => $amount,
        ],
        array_keys($travel),
        array_values($travel)
    ),
    'investments' => array_map(
        static fn (string $month, float $amount): array => [
            'month' => $month,
            'amount' => $amount,
        ],
        array_keys($investments),
        array_values($investments)
    ),
]);
