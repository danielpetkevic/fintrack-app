<?php

declare(strict_types=1);

require_once __DIR__ . '/auth.php';

function requireAdmin(PDO $pdo): array
{
    $user = requireAuth($pdo);

    if ($user['vaidmuo'] !== 'administratorius') {
        http_response_code(403);
        echo json_encode(['message' => 'Neturite prieigos teisių']);
        exit;
    }

    return $user;
}
