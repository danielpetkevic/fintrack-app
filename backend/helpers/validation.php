<?php

declare(strict_types=1);

require_once __DIR__ . '/response.php';

function readJsonInput(): array
{
    try {
        $input = json_decode(
            file_get_contents('php://input'),
            true,
            512,
            JSON_THROW_ON_ERROR
        );
    } catch (JsonException) {
        jsonError(400, 'Neteisingas užklausos formatas.');
    }

    if (!is_array($input)) {
        jsonError(400, 'Neteisingas užklausos formatas.');
    }

    return $input;
}

function validateOperationInput(PDO $pdo, array $input): array
{
    $categoryId = filter_var(
        $input['kategorijos_id'] ?? null,
        FILTER_VALIDATE_INT
    );

    $rawAmount = $input['suma'] ?? null;
    $amount = is_string($rawAmount) || is_int($rawAmount)
        || is_float($rawAmount)
        ? (string) $rawAmount
        : '';

    $date = $input['data'] ?? null;
    $description = $input['aprasymas'] ?? '';

    if (
        $categoryId === false || $categoryId < 1 ||
        !preg_match('/^\d{1,10}(\.\d{1,2})?$/', $amount) ||
        (float) $amount <= 0 ||
        !is_string($date) ||
        !is_string($description) ||
        mb_strlen($description) > 255
    ) {
        jsonError(422, 'Patikrinkite įvestus duomenis.');
    }

    $parsedDate = DateTimeImmutable::createFromFormat('!Y-m-d', $date);

    if (!$parsedDate || $parsedDate->format('Y-m-d') !== $date) {
        jsonError(422, 'Neteisinga operacijos data.');
    }

    $stmt = $pdo->prepare(
        'SELECT id FROM kategorijos
         WHERE id = :id AND aktyvi = 1'
    );
    $stmt->execute(['id' => $categoryId]);

    if (!$stmt->fetch()) {
        jsonError(422, 'Pasirinkta kategorija negalioja.');
    }

    return [
        'kategorijos_id' => $categoryId,
        'suma' => $amount,
        'data' => $date,
        'aprasymas' => trim($description),
    ];
}

function requireOperationId(): int
{
    $id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);

    if ($id === false || $id < 1) {
        jsonError(422, 'Neteisingas operacijos ID.');
    }

    return $id;
}
