<?php
// login.php : POST = login, GET = who am I, DELETE = logout
require_once '_db.php';

switch ($_SERVER['REQUEST_METHOD']) {

    case 'POST':
        $in = body();
        $username = trim($in['username'] ?? '');
        $password = $in['password'] ?? '';

        if ($username === '' || $password === '') {
            respond(['error' => 'Username and password are required'], 422);
        }

        $stmt = $pdo->prepare('SELECT id, username, password_hash, role FROM users WHERE username = ?');
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            respond(['error' => 'Invalid username or password'], 401);
        }

        session_regenerate_id(true);
        $_SESSION['user'] = [
            'id'       => (int) $user['id'],
            'username' => $user['username'],
            'role'     => $user['role'],
        ];
        respond(['message' => 'Logged in', 'user' => $_SESSION['user']]);

    case 'GET':
        require_once '_auth.php';
        respond(require_login());

    case 'DELETE':
        $_SESSION = [];
        session_destroy();
        respond(['message' => 'Logged out']);

    default:
        respond(['error' => 'Method not allowed'], 405);
}
