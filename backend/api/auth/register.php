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

$name = $input['name'] ?? '';
$email = $input['email'] ?? '';
$password = $input['password'] ?? '';
$confirmPassword = $input['confirmPassword'] ?? '';

if (
    !is_string($name) ||
    !is_string($email) ||
    !is_string($password) ||
    !is_string($confirmPassword)
) {
    http_response_code(422);
    echo json_encode(['message' => 'Neteisingi įvesties duomenys']);
    exit;
}

$name = trim($name);
$email = trim($email);

if (
    mb_strlen($name) < 2 ||
    mb_strlen($name) > 100 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 255 ||
    strlen($password) < 8 ||
    strlen($password) > 72 ||
    $password !== $confirmPassword
) {
    http_response_code(422);
    echo json_encode([
        'message' => 'Patikrinkite savo vardo, el. pašto ir slaptažodžio duomenis'
    ]);
    exit;
}

try {
    $stmt = $pdo->prepare(
        'INSERT INTO naudotojai
            (vardas, el_pastas, slaptazodis, vaidmuo, aktyvus)
         VALUES
            (:name, :email, :password, :role, 1)'
    );

    $stmt->execute([
        'name' => $name,
        'email' => $email,
        'password' => password_hash(
            $password,
            PASSWORD_DEFAULT
        ),
        'role' => 'naudotojas',
    ]);

    $userId = (int) $pdo->lastInsertId();

    session_regenerate_id(true);

    $_SESSION['user_id'] = $userId;
    $_SESSION['role'] = 'naudotojas';

    http_response_code(201);

    echo json_encode([
        'message' => 'Registracija sėkminga',
        'user' => [
            'id' => $userId,
            'name' => $name,
            'email' => $email,
            'role' => 'naudotojas',
        ]
    ]);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        http_response_code(409);
        echo json_encode([
            'message' => 'El. paštas jau užregistruotas'
        ]);
        exit;
    }

    error_log($e->getMessage());

    http_response_code(500);
    echo json_encode([
        'message' => 'Registracija nepavyko'
    ]);
}
