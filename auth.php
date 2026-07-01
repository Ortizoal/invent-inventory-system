<?php
session_start();
require_once 'config.php';

function login($username, $password) {
    $pdo = getDbConnection();
    $stmt = $pdo->prepare('SELECT id, username, password_hash FROM admins WHERE username = ?');
    $stmt->execute([$username]);
    $admin = $stmt->fetch();
    if ($admin && password_verify($password, $admin['password_hash'])) {
        $_SESSION['admin_id'] = $admin['id'];
        $_SESSION['admin_username'] = $admin['username'];
        return true;
    }
    return false;
}

function logout() {
    session_destroy();
}

function requireAuth() {
    session_start();
    if (empty($_SESSION['admin_id'])) {
        http_response_code(401);
        sendJson(['error' => 'Unauthorized']);
    }
}

function getAdminInfo() {
    session_start();
    if (!empty($_SESSION['admin_id'])) {
        return [
            'id' => $_SESSION['admin_id'],
            'username' => $_SESSION['admin_username'],
        ];
    }
    return null;
}
