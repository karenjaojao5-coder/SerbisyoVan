<?php
// fees.php : GET (list; ?status=unpaid for the unpaid list), POST, PUT, DELETE
require_once '_db.php';
require_once '_auth.php';

$user = require_login();
$id   = isset($_GET['id']) ? (int) $_GET['id'] : 0;

$select = 'SELECT f.id, f.pupil_id, p.name AS pupil_name, p.parent_id, f.month, f.amount, f.status
           FROM monthly_fees f
           JOIN pupils p ON p.id = f.pupil_id';

switch ($_SERVER['REQUEST_METHOD']) {

    case 'GET':
        $where  = [];
        $params = [];
        if ($user['role'] === 'parent') {
            // Rule 2: Parent sees ONLY fees of their own children
            $where[]  = 'p.parent_id = ?';
            $params[] = $user['id'];
        }
        if ($id) {
            $where[]  = 'f.id = ?';
            $params[] = $id;
        }
        // Key feature: list of unpaid fees  ->  GET fees.php?status=unpaid
        if (isset($_GET['status'])) {
            if (!in_array($_GET['status'], ['paid', 'unpaid'], true)) {
                respond(['error' => "status must be 'paid' or 'unpaid'"], 422);
            }
            $where[]  = 'f.status = ?';
            $params[] = $_GET['status'];
        }
        $sql  = $select . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . ' ORDER BY f.month DESC, f.id';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();
        if ($id) {
            $rows ? respond($rows[0]) : respond(['error' => 'Fee not found'], 404);
        }
        respond($rows);

    case 'POST':
        require_operator();
        $in       = body();
        $pupil_id = (int) ($in['pupil_id'] ?? 0);
        $month    = trim($in['month'] ?? '');
        $amount   = $in['amount'] ?? null;
        $status   = $in['status'] ?? 'unpaid';

        if (!$pupil_id || !preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $month)
            || !is_numeric($amount) || $amount <= 0
            || !in_array($status, ['paid', 'unpaid'], true)) {
            respond(['error' => "pupil_id, month (YYYY-MM), amount (> 0) and status ('paid'/'unpaid') are required"], 422);
        }
        $stmt = $pdo->prepare('SELECT id FROM pupils WHERE id = ?');
        $stmt->execute([$pupil_id]);
        if (!$stmt->fetch()) respond(['error' => 'Pupil not found'], 404);

        try {
            $stmt = $pdo->prepare('INSERT INTO monthly_fees (pupil_id, month, amount, status) VALUES (?, ?, ?, ?)');
            $stmt->execute([$pupil_id, $month, $amount, $status]);
        } catch (PDOException $e) {
            respond(['error' => 'A fee for this pupil and month already exists'], 409);
        }
        respond(['message' => 'Fee added', 'id' => (int) $pdo->lastInsertId()], 201);

    case 'PUT':
        require_operator();
        if (!$id) respond(['error' => 'id is required'], 422);

        $stmt = $pdo->prepare('SELECT * FROM monthly_fees WHERE id = ?');
        $stmt->execute([$id]);
        $fee = $stmt->fetch();
        if (!$fee) respond(['error' => 'Fee not found'], 404);

        $in     = body();
        $amount = $in['amount'] ?? $fee['amount'];
        $status = $in['status'] ?? $fee['status'];

        if (!is_numeric($amount) || $amount <= 0 || !in_array($status, ['paid', 'unpaid'], true)) {
            respond(['error' => "amount must be > 0 and status must be 'paid' or 'unpaid'"], 422);
        }
        $stmt = $pdo->prepare('UPDATE monthly_fees SET amount = ?, status = ? WHERE id = ?');
        $stmt->execute([$amount, $status, $id]);
        respond(['message' => 'Fee updated']);

    case 'DELETE':
        require_operator();
        if (!$id) respond(['error' => 'id is required'], 422);
        $stmt = $pdo->prepare('DELETE FROM monthly_fees WHERE id = ?');
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) respond(['error' => 'Fee not found'], 404);
        respond(['message' => 'Fee deleted']);

    default:
        respond(['error' => 'Method not allowed'], 405);
}
