<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

require_once('../../config/db.php');

// Decode JSON properly
$data = json_decode(file_get_contents("php://input"), true);

if (isset($data['email']) && isset($data['password'])) {

    $email = $conn->real_escape_string($data['email']);
    $password = $data['password'];

    // 1️⃣ Admin table
    $adminQuery = "SELECT * FROM admin_profiles WHERE email = '$email' LIMIT 1";
    $adminResult = $conn->query($adminQuery);

    // 2️⃣ Employee table
    $empQuery = "SELECT * FROM employees WHERE email = '$email' LIMIT 1";
    $empResult = $conn->query($empQuery);

    if ($adminResult && $adminResult->num_rows > 0) {
        $user = $adminResult->fetch_assoc();
        if (password_verify($password, $user['password'])) {
            $user['role'] = 'admin';
            echo json_encode(["status" => true, "message" => "Admin login successful", "user" => $user]);
        } else {
            echo json_encode(["status" => false, "message" => "Incorrect password"]);
        }

    } elseif ($empResult && $empResult->num_rows > 0) {
        $user = $empResult->fetch_assoc();
        if (password_verify($password, $user['password'])) {
            $user['role'] = 'employee';
            echo json_encode(["status" => true, "message" => "Employee login successful", "user" => $user]);
        } else {
            echo json_encode(["status" => false, "message" => "Incorrect password"]);
        }

    } else {
        echo json_encode(["status" => false, "message" => "No user found with this email"]);
    }

} else {
    echo json_encode(["status" => false, "message" => "Missing email or password"]);
}
