<?php

declare(strict_types=1);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['message' => 'Metodas neleidžiamas']);
    exit;
}

$input = json_decode(
    file_get_contents('php://input'),
    true
);

if (!is_array($input)) {
    http_response_code(400);
    echo json_encode(['message' => 'Neteisingas JSON formatas']);
    exit;
}

$email = trim($input['email'] ?? '');
$password = $input['password'] ?? '';

if (
    !is_string($email) ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    !is_string($password) ||
    $password === ''
) {
    http_response_code(422);
    echo json_encode(['message' => 'Neteisingi prisijungimo duomenys']);
    exit;
}

$stmt = $pdo->prepare(
    'SELECT id, vardas, el_pastas,
            slaptazodis, vaidmuo, aktyvus
     FROM naudotojai
     WHERE el_pastas = :email'
);

$stmt->execute(['email' => $email]);
$user = $stmt->fetch();

if (
    !$user ||
    !$user['aktyvus'] ||
    !password_verify($password, $user['slaptazodis'])
) {
    http_response_code(401);
    echo json_encode([
        'message' => 'Neteisingas el. paštas arba slaptažodis'
    ]);
    exit;
}

session_regenerate_id(true);

$_SESSION['user_id'] = (int) $user['id'];
$_SESSION['role'] = $user['vaidmuo'];

echo json_encode([
    'message' => 'Login successful',
    'user' => [
        'id' => (int) $user['id'],
        'name' => $user['vardas'],
        'email' => $user['el_pastas'],
        'role' => $user['vaidmuo'],
    ],
]);
