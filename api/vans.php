<?php
// vans.php : GET (list/one), POST (add), PUT (update), DELETE (remove)
require_once '_db.php';
require_once '_auth.php';
require_once '_rules.php';

$user = require_login();
$id   = isset($_GET['id']) ? (int) $_GET['id'] : 0;

// Shared SELECT: every van comes with seats_taken and seats_left.
$select = 'SELECT v.id, v.plate_number, v.model, v.seat_count, v.route,
                  (SELECT COUNT(*) FROM pupils p WHERE p.van_id = v.id) AS seats_taken,
                  v.seat_count - (SELECT COUNT(*) FROM pupils p WHERE p.van_id = v.id) AS seats_left
           FROM vans v';

switch ($_SERVER['REQUEST_METHOD']) {

    case 'GET':
        if ($user['role'] === 'operator') {
            // Operator sees every van
            if ($id) {
                $stmt = $pdo->prepare("$select WHERE v.id = ?");
                $stmt->execute([$id]);
            } else {
                $stmt = $pdo->query("$select ORDER BY v.id");
            }
        } else {
            // Rule 2: Parent sees ONLY vans that carry their own children
            $own = 'v.id IN (SELECT van_id FROM pupils WHERE parent_id = ? AND van_id IS NOT NULL)';
            if ($id) {
                $stmt = $pdo->prepare("$select WHERE $own AND v.id = ?");
                $stmt->execute([$user['id'], $id]);
            } else {
                $stmt = $pdo->prepare("$select WHERE $own ORDER BY v.id");
                $stmt->execute([$user['id']]);
            }
        }
        $rows = $stmt->fetchAll();
        if ($id) {
            $rows ? respond($rows[0]) : respond(['error' => 'Van not found'], 404);
        }
        respond($rows);

    case 'POST':
        require_operator();
        $in = body();
        $plate = trim($in['plate_number'] ?? '');
        $model = trim($in['model'] ?? '');
        $seats = (int) ($in['seat_count'] ?? 0);
        $route = trim($in['route'] ?? '');

        if ($plate === '' || $model === '' || $route === '' || $seats < 1) {
            respond(['error' => 'plate_number, model, route and seat_count (at least 1) are required'], 422);
        }
        try {
            $stmt = $pdo->prepare('INSERT INTO vans (plate_number, model, seat_count, route) VALUES (?, ?, ?, ?)');
            $stmt->execute([$plate, $model, $seats, $route]);
        } catch (PDOException $e) {
            respond(['error' => 'Plate number already exists'], 409);
        }
        respond(['message' => 'Van added', 'id' => (int) $pdo->lastInsertId()], 201);

    case 'PUT':
        require_operator();
        if (!$id) respond(['error' => 'id is required'], 422);

        $stmt = $pdo->prepare('SELECT * FROM vans WHERE id = ?');
        $stmt->execute([$id]);
        $van = $stmt->fetch();
        if (!$van) respond(['error' => 'Van not found'], 404);

        $in    = body();
        $plate = trim($in['plate_number'] ?? $van['plate_number']);
        $model = trim($in['model'] ?? $van['model']);
        $seats = (int) ($in['seat_count'] ?? $van['seat_count']);
        $route = trim($in['route'] ?? $van['route']);

        if ($plate === '' || $model === '' || $route === '' || $seats < 1) {
            respond(['error' => 'Invalid values'], 422);
        }
        // Rule 3 also applies here: cannot shrink a van below its current passengers
        if ($seats < seats_taken($pdo, $id)) {
            respond(['error' => 'seat_count is lower than the pupils already assigned'], 409);
        }
        try {
            $stmt = $pdo->prepare('UPDATE vans SET plate_number=?, model=?, seat_count=?, route=? WHERE id=?');
            $stmt->execute([$plate, $model, $seats, $route, $id]);
        } catch (PDOException $e) {
            respond(['error' => 'Plate number already exists'], 409);
        }
        respond(['message' => 'Van updated']);

    case 'DELETE':
        require_operator();
        if (!$id) respond(['error' => 'id is required'], 422);
        $stmt = $pdo->prepare('DELETE FROM vans WHERE id = ?');
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) respond(['error' => 'Van not found'], 404);
        respond(['message' => 'Van deleted']);

    default:
        respond(['error' => 'Method not allowed'], 405);
}
