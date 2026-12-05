<?php
// _rules.php : business rules. Never called directly.
require_once '_db.php';

// Count how many pupils are currently riding a van.
function seats_taken(PDO $pdo, int $van_id): int {
    $stmt = $pdo->prepare('SELECT COUNT(*) FROM pupils WHERE van_id = ?');
    $stmt->execute([$van_id]);
    return (int) $stmt->fetchColumn();
}

// Rule 3 (KEY FEATURE): a pupil cannot be assigned to a van that is already full.
// Call this INSIDE a transaction. FOR UPDATE locks the van row so two requests
// at the same moment cannot both grab the last seat.
// Returns null if OK, or an error message string if the rule is broken.
function check_van_capacity(PDO $pdo, int $van_id): ?string {
    $stmt = $pdo->prepare('SELECT seat_count FROM vans WHERE id = ? FOR UPDATE');
    $stmt->execute([$van_id]);
    $van = $stmt->fetch();

    if (!$van) {
        return 'Van not found';
    }
    if (seats_taken($pdo, $van_id) >= (int) $van['seat_count']) {
        return 'Van is full. No seats available';
    }
    return null;
}
