<?php

declare(strict_types=1);

require_once __DIR__ . '/../../middleware/auth.php';

header('Content-Type: application/json; charset=utf-8');

$user = requireAuth($pdo);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode([
        'message' => 'Metodas neleidžiamas.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$userId = (int) $user['id'];

$search = trim($_GET['search'] ?? '');
$type = $_GET['type'] ?? '';
$category = $_GET['category'] ?? '';
$dateFrom = $_GET['date_from'] ?? '';
$dateTo = $_GET['date_to'] ?? '';

function invalidFilter(): never
{
    http_response_code(422);
    echo json_encode([
        'message' => 'Neteisingi filtravimo duomenys.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

function validDate(string $value): bool
{
    $date = DateTimeImmutable::createFromFormat(
        '!Y-m-d',
        $value
    );

    return $date !== false
        && $date->format('Y-m-d') === $value;
}

// Tikriname GET parametrus
if (
    !in_array($type, ['', 'pajamos', 'islaidos'], true)
    || mb_strlen($search) > 255
    || ($category !== ''
        && filter_var($category, FILTER_VALIDATE_INT) === false)
    || ($dateFrom !== '' && !validDate($dateFrom))
    || ($dateTo !== '' && !validDate($dateTo))
    || ($dateFrom !== '' && $dateTo !== ''
        && $dateFrom > $dateTo)
) {
    invalidFilter();
}

// Dinamine SQL uzklausa
$sql = '
    SELECT
        o.id,
        o.kategorijos_id,
        o.suma,
        o.data,
        o.aprasymas,
        k.pavadinimas AS kategorija,
        k.tipas
    FROM operacijos o
    JOIN kategorijos k
        ON o.kategorijos_id = k.id
    WHERE o.naudotojo_id = :user_id
';

$params = [
    'user_id' => $userId
];

if ($search !== '') {
    $sql .= ' AND o.aprasymas LIKE :search';
    $params['search'] = '%' . $search . '%';
}

if ($type !== '') {
    $sql .= ' AND k.tipas = :type';
    $params['type'] = $type;
}

if ($category !== '') {
    $sql .= ' AND o.kategorijos_id = :category';
    $params['category'] = (int) $category;
}

if ($dateFrom !== '') {
    $sql .= ' AND o.data >= :date_from';
    $params['date_from'] = $dateFrom;
}

if ($dateTo !== '') {
    $sql .= ' AND o.data <= :date_to';
    $params['date_to'] = $dateTo;
}

$sql .= ' ORDER BY o.data DESC, o.id DESC';

$stmt = $pdo->prepare($sql);
$stmt->execute($params);

echo json_encode([
    'operations' => $stmt->fetchAll()
], JSON_UNESCAPED_UNICODE);
