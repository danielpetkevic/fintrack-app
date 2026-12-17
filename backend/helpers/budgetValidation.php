<?php

declare(strict_types=1);

require_once __DIR__ . '/response.php';
require_once __DIR__ . '/validation.php';

function budgetMonthStart(mixed $value): string
{
    if (
        !is_string($value)
        || !preg_match('/^\d{4}-\d{2}$/', $value)
        || (int) substr($value, 0, 4) < 1000
    ) {
        jsonError(422, 'Nurodykite mėnesį YYYY-MM formatu.');
    }

    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value . '-01');

    if (!$date || $date->format('Y-m') !== $value) {
        jsonError(422, 'Nurodytas neteisingas mėnuo.');
    }

    return $date->format('Y-m-d');
}

function budgetId(): int
{
    $id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);

    if ($id === false || $id === null || $id < 1) {
        jsonError(422, 'Neteisingas biudžeto ID.');
    }

    return $id;
}

function budgetAmount(mixed $value, bool $allowZero = false): string
{
    $amount = is_string($value) || is_int($value) ? (string) $value : '';
    $nonZeroDigits = str_replace(['.', '0'], '', $amount);

    if (
        !preg_match('/^\d{1,10}(?:\.\d{1,2})?$/', $amount)
        || (!$allowZero && $nonZeroDigits === '')
    ) {
        jsonError(
            422,
            $allowZero
                ? 'Suma turi būti neneigiama ir turėti ne daugiau kaip du skaitmenis po kablelio.'
                : 'Limitas turi būti didesnis už nulį ir turėti ne daugiau kaip du skaitmenis po kablelio.'
        );
    }

    return $amount;
}

function expenseCategoryId(PDO $pdo, mixed $value): int
{
    $id = filter_var($value, FILTER_VALIDATE_INT);

    if ($id === false || $id === null || $id < 1) {
        jsonError(422, 'Neteisingas kategorijos ID.');
    }

    $stmt = $pdo->prepare(
        'SELECT id FROM kategorijos WHERE id = :id AND tipas = :type'
    );
    $stmt->execute([
        'id' => $id,
        'type' => 'islaidos',
    ]);

    if (!$stmt->fetch()) {
        jsonError(422, 'Pasirinkite galiojančią išlaidų kategoriją.');
    }

    return $id;
}
