<?php

declare(strict_types=1);

require_once __DIR__ . '/../../../middleware/admin.php';
require_once __DIR__ . '/../../../helpers/categoryValidation.php';

requireAdmin($pdo);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    categoryError(405, 'Metodas neleidžiamas.');
}

$data = validateCategory(readCategoryInput());

// Tikriname, ar tokia kategorija jau yra.
$stmt = $pdo->prepare(
    'SELECT id FROM kategorijos
     WHERE pavadinimas = :name AND tipas = :type'
);

$stmt->execute([
    'name' => $data['pavadinimas'],
    'type' => $data['tipas']
]);

if ($stmt->fetch()) {
    categoryError(
        409,
        'Tokia kategorija jau egzistuoja.'
    );
}

try {
    $stmt = $pdo->prepare(
        'INSERT INTO kategorijos
            (pavadinimas, tipas, aktyvi)
         VALUES (:name, :type, 1)'
    );

    $stmt->execute([
        'name' => $data['pavadinimas'],
        'type' => $data['tipas']
    ]);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        categoryError(409, 'Tokia kategorija jau egzistuoja.');
    }

    throw $e;
}

http_response_code(201);

echo json_encode([
    'message' => 'Kategorija sėkmingai sukurta.',
    'id' => (int) $pdo->lastInsertId()
], JSON_UNESCAPED_UNICODE);
