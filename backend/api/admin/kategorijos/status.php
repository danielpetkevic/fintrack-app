<?php

declare(strict_types=1);

require_once __DIR__ . '/../../../middleware/admin.php';
require_once __DIR__ . '/../../../helpers/categoryValidation.php';

requireAdmin($pdo);

if ($_SERVER['REQUEST_METHOD'] !== 'PATCH') {
    categoryError(405, 'Metodas neleidžiamas.');
}

$id = categoryId();
$input = readCategoryInput();

$active = $input['aktyvi'] ?? null;

if (!is_bool($active)) {
    categoryError(422, 'Neteisinga kategorijos būsena.');
}

$stmt = $pdo->prepare(
    'SELECT id FROM kategorijos WHERE id = :id'
);

$stmt->execute(['id' => $id]);

if (!$stmt->fetch()) {
    categoryError(404, 'Kategorija nerasta.');
}

$stmt = $pdo->prepare(
    'UPDATE kategorijos
     SET aktyvi = :active
     WHERE id = :id'
);

$stmt->execute([
    'active' => (int) $active,
    'id' => $id
]);

echo json_encode([
    'message' => $active
        ? 'Kategorija aktyvuota.'
        : 'Kategorija išjungta.'
], JSON_UNESCAPED_UNICODE);
