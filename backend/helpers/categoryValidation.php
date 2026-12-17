<?php

declare(strict_types=1);

function categoryError(int $status, string $message): never
{
    http_response_code($status);

    echo json_encode([
        'message' => $message
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

function readCategoryInput(): array
{
    $input = json_decode(
        file_get_contents('php://input'),
        true
    );

    if (!is_array($input)) {
        categoryError(400, 'Neteisingas užklausos formatas.');
    }

    return $input;
}

function validateCategory(array $input): array
{
    $name = $input['pavadinimas'] ?? null;
    $type = $input['tipas'] ?? null;

    if (!is_string($name) || !is_string($type)) {
        categoryError(422, 'Neteisingi kategorijos duomenys.');
    }

    $name = trim($name);

    if (mb_strlen($name) < 2 || mb_strlen($name) > 100) {
        categoryError(
            422,
            'Kategorijos pavadinimas turi būti nuo 2 iki 100 simbolių.'
        );
    }

    if (!in_array($type, ['pajamos', 'islaidos'], true)) {
        categoryError(422, 'Neteisingas kategorijos tipas.');
    }

    return [
        'pavadinimas' => $name,
        'tipas' => $type
    ];
}

function categoryId(): int
{
    $id = filter_var(
        $_GET['id'] ?? null,
        FILTER_VALIDATE_INT
    );

    if ($id === false || $id === null || $id < 1) {
        categoryError(422, 'Neteisingas kategorijos ID.');
    }

    return $id;
}
