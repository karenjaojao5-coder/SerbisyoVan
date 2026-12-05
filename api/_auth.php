<?php
// _auth.php : login checks. Never called directly.
require_once '_db.php';

// Must be logged in. Returns the user array: id, username, role.
function require_login(): array {
    if (empty($_SESSION['user'])) {
        respond(['error' => 'Not logged in'], 401);
    }
    return $_SESSION['user'];
}

// Rule 1: only the Operator may add / update / delete.
function require_operator(): array {
    $user = require_login();
    if ($user['role'] !== 'operator') {
        respond(['error' => 'Only the Operator can do this'], 403);
    }
    return $user;
}
