<?php

declare(strict_types=1);

require_once __DIR__ . '/../../../middleware/admin.php';
require_once __DIR__ . '/../../../helpers/categoryValidation.php';

requireAdmin($pdo);

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    categoryError(405, 'Metodas neleidžiamas.');
}

$id = categoryId();
$data = validateCategory(readCategoryInput());

$stmt = $pdo->prepare(
    'SELECT id, tipas
     FROM kategorijos
     WHERE id = :id'
);

$stmt->execute(['id' => $id]);
$category = $stmt->fetch();

if (!$category) {
    categoryError(404, 'Kategorija nerasta.');
}

// Neleidziame keisti tipo, jei kategorija jau naudojama.
$stmt = $pdo->prepare(
    'SELECT COUNT(*) FROM operacijos
     WHERE kategorijos_id = :id'
);

$stmt->execute(['id' => $id]);
$hasOperations = (int) $stmt->fetchColumn() > 0;

if ($hasOperations && $category['tipas'] !== $data['tipas']) {
    categoryError(
        409,
        'Negalima keisti kategorijos tipo, nes ji jau naudojama operacijose.'
    );
}

try {
    $stmt = $pdo->prepare(
        'UPDATE kategorijos
         SET pavadinimas = :name,
             tipas = :type
         WHERE id = :id'
    );

    $stmt->execute([
        'name' => $data['pavadinimas'],
        'type' => $data['tipas'],
        'id' => $id
    ]);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        categoryError(409, 'Tokia kategorija jau egzistuoja.');
    }

    throw $e;
}

echo json_encode([
    'message' => 'Kategorija sėkmingai atnaujinta.'
], JSON_UNESCAPED_UNICODE);
