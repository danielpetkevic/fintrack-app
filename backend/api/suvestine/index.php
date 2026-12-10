<?php

declare(strict_types=1);

require_once __DIR__ . '/../../middleware/auth.php';

$user = requireAuth($pdo);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode([
        'message' => 'Metodas neleidžiamas.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Jei menuo nenurodytas, naudojamas dabartinis.
$month = $_GET['menuo'] ?? date('Y-m');

if (
    !is_string($month) ||
    !preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $month)
) {
    http_response_code(422);
    echo json_encode([
        'message' => 'Neteisingas mėnesio formatas.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$dateFrom = $month . '-01';

$dateTo = (new DateTimeImmutable($dateFrom))
    ->modify('+1 month')
    ->format('Y-m-d');

// Apskaiciuojame pajamas ir islaidas.
$stmt = $pdo->prepare(
    "SELECT
        COALESCE(SUM(
            CASE WHEN k.tipas = 'pajamos'
            THEN o.suma ELSE 0 END
        ), 0) AS pajamos,

        COALESCE(SUM(
            CASE WHEN k.tipas = 'islaidos'
            THEN o.suma ELSE 0 END
        ), 0) AS islaidos

     FROM operacijos o
     INNER JOIN kategorijos k
        ON o.kategorijos_id = k.id

     WHERE o.naudotojo_id = :user_id
       AND o.data >= :date_from
       AND o.data < :date_to"
);

$stmt->execute([
    'user_id' => (int) $user['id'],
    'date_from' => $dateFrom,
    'date_to' => $dateTo,
]);

$result = $stmt->fetch();

$pajamos = (float) $result['pajamos'];
$islaidos = (float) $result['islaidos'];

echo json_encode([
    'menuo' => $month,
    'pajamos' => $pajamos,
    'islaidos' => $islaidos,
    'likutis' => round($pajamos - $islaidos, 2),
], JSON_UNESCAPED_UNICODE);
