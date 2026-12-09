<?php

declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';

function requireAuth(PDO $pdo): array
{
    if (!isset($_SESSION['user_id'])) {
        jsonError(401, 'Neautorizuotas');
    }

    $stmt = $pdo->prepare(
        'SELECT id, vardas, el_pastas, vaidmuo
         FROM naudotojai
         WHERE id = :id AND aktyvus = 1'
    );

    $stmt->execute([
        'id' => $_SESSION['user_id']
    ]);

    $user = $stmt->fetch();

    if (!$user) {
        $_SESSION = [];
        session_destroy();

        jsonError(401, 'Neautorizuotas');
    }

    return $user;
}
