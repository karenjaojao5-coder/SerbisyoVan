<?php
// users.php : GET = list of Parent accounts. Operator only.
// React uses it to fill the "Parent" dropdown when adding a pupil.
require_once '_db.php';
require_once '_auth.php';

require_operator();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    respond(['error' => 'Method not allowed'], 405);
}

$stmt = $pdo->query("SELECT id, username FROM users WHERE role = 'parent' ORDER BY username");
respond($stmt->fetchAll());
