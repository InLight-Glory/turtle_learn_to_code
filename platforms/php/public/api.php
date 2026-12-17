<?php
declare(strict_types=1);

const MAX_BODY_BYTES = 524288;
$configFile = dirname(__DIR__) . '/config.php';
if (!is_file($configFile)) {
    json_response(500, ['error' => 'Server configuration is missing.']);
}
$config = require $configFile;

session_name((string) $config['session_name']);
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => (bool) $config['secure_cookies'],
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'self'");

try {
    $pdo = new PDO($config['dsn'], $config['username'], $config['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $path = '/' . trim((string) ($_SERVER['PATH_INFO'] ?? ''), '/');

    if ($method === 'GET' && $path === '/health') {
        json_response(200, ['ok' => true, 'edition' => 'php-mysql', 'version' => 1]);
    }
    if ($method === 'POST' && $path === '/auth/login') {
        $body = json_body();
        $username = trim((string) ($body['username'] ?? ''));
        $password = (string) ($body['password'] ?? '');
        $stmt = $pdo->prepare('SELECT id, username, display_name, password_hash, role FROM users WHERE username = ? AND is_active = 1');
        $stmt->execute([$username]);
        $user = $stmt->fetch();
        if (!$user || !password_verify($password, $user['password_hash'])) {
            audit($pdo, $config, null, 'login_failed', ['username' => mb_substr($username, 0, 80)]);
            json_response(401, ['error' => 'Invalid credentials.']);
        }
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $user['id'];
        audit($pdo, $config, (int) $user['id'], 'login_succeeded');
        json_response(200, ['user' => public_user($user)]);
    }
    if ($method === 'POST' && $path === '/auth/logout') {
        $userId = current_user_id();
        $_SESSION = [];
        session_destroy();
        if ($userId !== null) audit($pdo, $config, $userId, 'logout');
        json_response(204, null);
    }
    if ($method === 'GET' && $path === '/auth/me') {
        $userId = require_user();
        $stmt = $pdo->prepare('SELECT id, username, display_name, role FROM users WHERE id = ? AND is_active = 1');
        $stmt->execute([$userId]);
        $user = $stmt->fetch();
        if (!$user) json_response(401, ['error' => 'Session is no longer valid.']);
        json_response(200, ['user' => public_user($user)]);
    }
    if ($path === '/progress' && $method === 'GET') {
        $userId = require_user();
        $stmt = $pdo->prepare('SELECT revision, snapshot, updated_at FROM learner_progress WHERE user_id = ?');
        $stmt->execute([$userId]);
        $row = $stmt->fetch();
        json_response(200, $row ? [
            'revision' => (int) $row['revision'],
            'snapshot' => json_decode($row['snapshot'], true, 32, JSON_THROW_ON_ERROR),
            'updatedAt' => $row['updated_at'],
        ] : ['revision' => 0, 'snapshot' => new stdClass(), 'updatedAt' => null]);
    }
    if ($path === '/progress' && $method === 'PUT') {
        $userId = require_user();
        $body = json_body();
        $revision = filter_var($body['revision'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 0]]);
        $snapshot = $body['snapshot'] ?? null;
        if ($revision === false || !valid_snapshot($snapshot)) {
            json_response(422, ['error' => 'revision and a valid snapshot are required.']);
        }
        $encoded = json_encode($snapshot, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES);
        $pdo->beginTransaction();
        $stmt = $pdo->prepare('SELECT revision FROM learner_progress WHERE user_id = ? FOR UPDATE');
        $stmt->execute([$userId]);
        $current = $stmt->fetchColumn();
        $currentRevision = $current === false ? 0 : (int) $current;
        if ($revision !== $currentRevision) {
            $pdo->rollBack();
            json_response(409, ['error' => 'Revision conflict.', 'revision' => $currentRevision]);
        }
        $nextRevision = $currentRevision + 1;
        $stmt = $pdo->prepare('INSERT INTO learner_progress (user_id, revision, snapshot) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE revision = VALUES(revision), snapshot = VALUES(snapshot)');
        $stmt->execute([$userId, $nextRevision, $encoded]);
        $pdo->commit();
        audit($pdo, $config, $userId, 'progress_saved', ['revision' => $nextRevision]);
        json_response(200, ['revision' => $nextRevision, 'snapshot' => $snapshot, 'updatedAt' => gmdate(DATE_ATOM)]);
    }

    json_response(404, ['error' => 'Not found.']);
} catch (Throwable $error) {
    error_log($error->__toString());
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    json_response(500, ['error' => 'Internal server error.']);
}

function json_response(int $status, mixed $body): never {
    http_response_code($status);
    if ($status !== 204) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }
    exit;
}

function json_body(): array {
    $length = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($length > MAX_BODY_BYTES) json_response(413, ['error' => 'Request body is too large.']);
    $body = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($body)) json_response(400, ['error' => 'A JSON object is required.']);
    return $body;
}

function current_user_id(): ?int {
    return isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : null;
}

function require_user(): int {
    $id = current_user_id();
    if ($id === null) json_response(401, ['error' => 'Authentication required.']);
    return $id;
}

function public_user(array $user): array {
    return ['id' => (int) $user['id'], 'username' => $user['username'], 'displayName' => $user['display_name'], 'role' => $user['role']];
}

function valid_snapshot(mixed $snapshot): bool {
    if (!is_array($snapshot)) return false;
    if (isset($snapshot['completedChallenges']) && !is_array($snapshot['completedChallenges'])) return false;
    if (isset($snapshot['completedChallenges'])) {
        foreach ($snapshot['completedChallenges'] as $id) {
            if (!is_string($id) || strlen($id) > 80) return false;
        }
    }
    return true;
}

function audit(PDO $pdo, array $config, ?int $actorId, string $event, ?array $data = null): void {
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
    $ipHash = $ip === '' ? null : hash_hmac('sha256', $ip, (string) $config['ip_hash_key']);
    $stmt = $pdo->prepare('INSERT INTO audit_events (actor_user_id, event_type, event_data, ip_hash) VALUES (?, ?, ?, ?)');
    $stmt->execute([$actorId, $event, $data === null ? null : json_encode($data, JSON_THROW_ON_ERROR), $ipHash]);
}
