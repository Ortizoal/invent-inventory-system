<?php
require_once 'config.php';
require_once 'auth.php';

$origin = $_SERVER['HTTP_ORIGIN'] ?? '*';
if (!empty($_SERVER['HTTP_ORIGIN'])) {
    header('Access-Control-Allow-Origin: ' . $_SERVER['HTTP_ORIGIN']);
    header('Access-Control-Allow-Credentials: true');
} else {
    header('Access-Control-Allow-Origin: *');
}
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

$method = $_SERVER['REQUEST_METHOD'];
$scriptName = str_replace('\\', '/', $_SERVER['SCRIPT_NAME']);
$requestUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$requestUri = str_replace('\\', '/', $requestUri);
$path = preg_replace('#^' . preg_quote($scriptName, '#') . '#', '', $requestUri);
$segments = array_values(array_filter(explode('/', trim($path, '/'))));

function parseInput() {
    return json_decode(file_get_contents('php://input'), true);
}

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$resource = $segments[0] ?? '';
$id = $segments[1] ?? null;

switch ($resource) {
    case 'auth':
        if ($method === 'POST' && $segments[2] === 'login') {
            $body = parseInput();
            if (login($body['username'] ?? '', $body['password'] ?? '')) {
                sendJson(['success' => true]);
            } else {
                http_response_code(401);
                sendJson(['error' => 'Invalid credentials']);
            }
        }
        if ($method === 'POST' && $segments[2] === 'logout') {
            logout();
            sendJson(['success' => true]);
        }
        if ($method === 'GET' && $segments[2] === 'me') {
            $admin = getAdminInfo();
            if ($admin) {
                sendJson($admin);
            } else {
                http_response_code(401);
                sendJson(['error' => 'Unauthorized']);
            }
        }
        break;
    case 'categories':
        requireAuth();
        handleCategories($method, $id);
        break;
    case 'suppliers':
        requireAuth();
        handleSuppliers($method, $id);
        break;
    case 'products':
        requireAuth();
        handleProducts($method, $id);
        break;
    case 'sales':
        requireAuth();
        handleSales($method, $id);
        break;
    case 'reports':
        requireAuth();
        handleReports($method);
        break;
    default:
        http_response_code(404);
        sendJson(['error' => 'Endpoint not found']);
}

function handleCategories($method, $id) {
    $pdo = getDbConnection();
    if ($method === 'GET') {
        $stmt = $pdo->query('SELECT * FROM categories ORDER BY name');
        sendJson($stmt->fetchAll());
    }
    if ($method === 'POST') {
        $data = parseInput();
        $stmt = $pdo->prepare('INSERT INTO categories (name) VALUES (?)');
        $stmt->execute([$data['name']]);
        sendJson(['id' => $pdo->lastInsertId()]);
    }
    if ($method === 'PUT' && $id) {
        $data = parseInput();
        $stmt = $pdo->prepare('UPDATE categories SET name = ? WHERE id = ?');
        $stmt->execute([$data['name'], $id]);
        sendJson(['success' => true]);
    }
    if ($method === 'DELETE' && $id) {
        $stmt = $pdo->prepare('DELETE FROM categories WHERE id = ?');
        $stmt->execute([$id]);
        sendJson(['success' => true]);
    }
}

function handleSuppliers($method, $id) {
    $pdo = getDbConnection();
    if ($method === 'GET') {
        $stmt = $pdo->query('SELECT * FROM suppliers ORDER BY name');
        sendJson($stmt->fetchAll());
    }
    if ($method === 'POST') {
        $data = parseInput();
        $stmt = $pdo->prepare('INSERT INTO suppliers (name, contact, phone, email) VALUES (?, ?, ?, ?)');
        $stmt->execute([$data['name'], $data['contact'], $data['phone'], $data['email']]);
        sendJson(['id' => $pdo->lastInsertId()]);
    }
    if ($method === 'PUT' && $id) {
        $data = parseInput();
        $stmt = $pdo->prepare('UPDATE suppliers SET name = ?, contact = ?, phone = ?, email = ? WHERE id = ?');
        $stmt->execute([$data['name'], $data['contact'], $data['phone'], $data['email'], $id]);
        sendJson(['success' => true]);
    }
    if ($method === 'DELETE' && $id) {
        $stmt = $pdo->prepare('DELETE FROM suppliers WHERE id = ?');
        $stmt->execute([$id]);
        sendJson(['success' => true]);
    }
}

function handleProducts($method, $id) {
    $pdo = getDbConnection();
    if ($method === 'GET') {
        $sql = 'SELECT p.*, c.name AS category_name, s.name AS supplier_name FROM products p LEFT JOIN categories c ON p.category_id = c.id LEFT JOIN suppliers s ON p.supplier_id = s.id ORDER BY p.name';
        $stmt = $pdo->query($sql);
        sendJson($stmt->fetchAll());
    }
    if ($method === 'POST') {
        $data = parseInput();
        $stmt = $pdo->prepare('INSERT INTO products (name, sku, category_id, supplier_id, price, stock, low_stock_threshold) VALUES (?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([$data['name'], $data['sku'], $data['category_id'], $data['supplier_id'], $data['price'], $data['stock'], $data['low_stock_threshold']]);
        sendJson(['id' => $pdo->lastInsertId()]);
    }
    if ($method === 'PUT' && $id) {
        $data = parseInput();
        $stmt = $pdo->prepare('UPDATE products SET name = ?, sku = ?, category_id = ?, supplier_id = ?, price = ?, stock = ?, low_stock_threshold = ? WHERE id = ?');
        $stmt->execute([$data['name'], $data['sku'], $data['category_id'], $data['supplier_id'], $data['price'], $data['stock'], $data['low_stock_threshold'], $id]);
        sendJson(['success' => true]);
    }
    if ($method === 'DELETE' && $id) {
        $stmt = $pdo->prepare('DELETE FROM products WHERE id = ?');
        $stmt->execute([$id]);
        sendJson(['success' => true]);
    }
}

function handleSales($method, $id) {
    $pdo = getDbConnection();
    if ($method === 'GET') {
        $sql = 'SELECT sr.*, p.name AS product_name FROM sales_receipts sr LEFT JOIN products p ON sr.product_id = p.id ORDER BY sr.sale_date DESC';
        $stmt = $pdo->query($sql);
        sendJson($stmt->fetchAll());
    }
    if ($method === 'POST') {
        $data = parseInput();
        $pdo->beginTransaction();
        $stmt = $pdo->prepare('INSERT INTO sales_receipts (product_id, quantity, total_price, sale_date) VALUES (?, ?, ?, ?)');
        $stmt->execute([$data['product_id'], $data['quantity'], $data['total_price'], $data['sale_date']]);
        $stmt = $pdo->prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
        $stmt->execute([$data['quantity'], $data['product_id']]);
        $pdo->commit();
        sendJson(['id' => $pdo->lastInsertId()]);
    }
    if ($method === 'DELETE' && $id) {
        sendJson(['error' => 'Delete sales is not supported']);
    }
}

function handleReports($method) {
    $pdo = getDbConnection();
    if ($method === 'GET') {
        $today = date('Y-m-d');
        $salesStmt = $pdo->prepare('SELECT COUNT(*) AS receipt_count, SUM(total_price) AS total_sales FROM sales_receipts WHERE sale_date = ?');
        $salesStmt->execute([$today]);
        $sales = $salesStmt->fetch();
        $lowStockStmt = $pdo->query('SELECT COUNT(*) AS low_stock_count FROM products WHERE stock <= low_stock_threshold');
        $lowStock = $lowStockStmt->fetch();
        $productsStmt = $pdo->query('SELECT * FROM products ORDER BY stock ASC LIMIT 5');
        sendJson([
            'daily_sales' => $sales,
            'low_stock_count' => $lowStock['low_stock_count'],
            'low_stock_products' => $productsStmt->fetchAll(),
        ]);
    }
}
