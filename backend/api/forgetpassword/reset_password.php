<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

require_once("../../config/db.php");

$data = json_decode(file_get_contents("php://input"), true);
$email = $data['email'] ?? '';
$newPassword = $data['new_password'] ?? '';
$confirmPassword = $data['confirm_password'] ?? '';

if (!$email || !$newPassword || !$confirmPassword) {
    echo json_encode(["status" => false, "message" => "All fields are required"]);
    exit;
}

if ($newPassword !== $confirmPassword) {
    echo json_encode(["status" => false, "message" => "Passwords do not match"]);
    exit;
}

$hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);

// Check which table email belongs to
$sqlAdmin = "SELECT id FROM admin_profiles WHERE email = ?";
$stmtAdmin = $conn->prepare($sqlAdmin);
$stmtAdmin->bind_param("s", $email);
$stmtAdmin->execute();
$resultAdmin = $stmtAdmin->get_result();

$sqlEmp = "SELECT emp_id FROM employees WHERE email = ?";
$stmtEmp = $conn->prepare($sqlEmp);
$stmtEmp->bind_param("s", $email);
$stmtEmp->execute();
$resultEmp = $stmtEmp->get_result();

if ($resultAdmin->num_rows > 0) {
    $table = "admin_profiles";
} elseif ($resultEmp->num_rows > 0) {
    $table = "employees";
} else {
    echo json_encode(["status" => false, "message" => "Email not found in any records"]);
    exit;
}

$sql = "UPDATE $table SET password=? WHERE email=?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ss", $hashedPassword, $email);

if ($stmt->execute()) {
    $conn->query("DELETE FROM password_resets WHERE email='$email'");
    echo json_encode(["status" => true, "message" => "Password updated successfully"]);
} else {
    echo json_encode(["status" => false, "message" => "Password update failed"]);
}
?>
