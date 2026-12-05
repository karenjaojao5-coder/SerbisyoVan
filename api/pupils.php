<?php
// pupils.php : GET (list/one), POST (add + assign van), PUT (update / reassign), DELETE
require_once '_db.php';
require_once '_auth.php';
require_once '_rules.php';

$user = require_login();
$id   = isset($_GET['id']) ? (int) $_GET['id'] : 0;

// Shared SELECT: includes van details and schedule info for parents.
$select = 'SELECT p.id, p.parent_id, p.van_id, p.name, p.school, p.pickup_point,
                  v.plate_number, v.model, v.route
           FROM pupils p
           LEFT JOIN vans v ON v.id = p.van_id';

switch ($_SERVER['REQUEST_METHOD']) {

    case 'GET':
        $where  = [];
        $params = [];
        if ($user['role'] === 'parent') {
            // Rule 2: Parent sees ONLY their own children
            $where[]  = 'p.parent_id = ?';
            $params[] = $user['id'];
        }
        if ($id) {
            $where[]  = 'p.id = ?';
            $params[] = $id;
        }
        $sql  = $select . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . ' ORDER BY p.id';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();
        if ($id) {
            $rows ? respond($rows[0]) : respond(['error' => 'Pupil not found'], 404);
        }
        respond($rows);

    case 'POST':
        require_operator();
        $in        = body();
        $parent_id = (int) ($in['parent_id'] ?? 0);
        $van_id    = !empty($in['van_id']) ? (int) $in['van_id'] : null;
        $name      = trim($in['name'] ?? '');
        $school    = trim($in['school'] ?? '');
        $pickup    = trim($in['pickup_point'] ?? '');

        if (!$parent_id || $name === '' || $school === '' || $pickup === '') {
            respond(['error' => 'parent_id, name, school and pickup_point are required'], 422);
        }
        // parent_id must be a real Parent account
        $stmt = $pdo->prepare("SELECT id FROM users WHERE id = ? AND role = 'parent'");
        $stmt->execute([$parent_id]);
        if (!$stmt->fetch()) respond(['error' => 'parent_id is not a Parent account'], 422);

        $pdo->beginTransaction();
        try {
            if ($van_id !== null) {
                $error = check_van_capacity($pdo, $van_id);   // Rule 3
                if ($error) {
                    $pdo->rollBack();
                    respond(['error' => $error], $error === 'Van not found' ? 404 : 409);
                }
            }
            $stmt = $pdo->prepare('INSERT INTO pupils (parent_id, van_id, name, school, pickup_point) VALUES (?, ?, ?, ?, ?)');
            $stmt->execute([$parent_id, $van_id, $name, $school, $pickup]);
            $new_id = (int) $pdo->lastInsertId();
            $pdo->commit();
        } catch (PDOException $e) {
            $pdo->rollBack();
            respond(['error' => 'Could not save pupil'], 500);
        }
        respond(['message' => 'Pupil added', 'id' => $new_id], 201);

    case 'PUT':
        require_operator();
        if (!$id) respond(['error' => 'id is required'], 422);

        $stmt = $pdo->prepare('SELECT * FROM pupils WHERE id = ?');
        $stmt->execute([$id]);
        $pupil = $stmt->fetch();
        if (!$pupil) respond(['error' => 'Pupil not found'], 404);

        $in     = body();
        $name   = trim($in['name'] ?? $pupil['name']);
        $school = trim($in['school'] ?? $pupil['school']);
        $pickup = trim($in['pickup_point'] ?? $pupil['pickup_point']);
        // van_id: if the key is sent use it (null = unassign), otherwise keep the old one
        $van_id = array_key_exists('van_id', $in)
            ? (!empty($in['van_id']) ? (int) $in['van_id'] : null)
            : ($pupil['van_id'] !== null ? (int) $pupil['van_id'] : null);

        if ($name === '' || $school === '' || $pickup === '') {
            respond(['error' => 'Invalid values'], 422);
        }

        $pdo->beginTransaction();
        try {
            // Rule 3 only matters when the pupil is moving to a DIFFERENT van
            $old_van = $pupil['van_id'] !== null ? (int) $pupil['van_id'] : null;
            if ($van_id !== null && $van_id !== $old_van) {
                $error = check_van_capacity($pdo, $van_id);
                if ($error) {
                    $pdo->rollBack();
                    respond(['error' => $error], $error === 'Van not found' ? 404 : 409);
                }
            }
            $stmt = $pdo->prepare('UPDATE pupils SET van_id=?, name=?, school=?, pickup_point=? WHERE id=?');
            $stmt->execute([$van_id, $name, $school, $pickup, $id]);
            $pdo->commit();
        } catch (PDOException $e) {
            $pdo->rollBack();
            respond(['error' => 'Could not update pupil'], 500);
        }
        respond(['message' => 'Pupil updated']);

    case 'DELETE':
        require_operator();
        if (!$id) respond(['error' => 'id is required'], 422);
        $stmt = $pdo->prepare('DELETE FROM pupils WHERE id = ?');
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) respond(['error' => 'Pupil not found'], 404);
        respond(['message' => 'Pupil deleted']);

    default:
        respond(['error' => 'Method not allowed'], 405);
}
