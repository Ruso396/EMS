<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

require_once("../../config/db.php");

$data = json_decode(file_get_contents("php://input"), true);
$email = $data['email'] ?? '';
$otp = $data['otp'] ?? '';

if (!$email || !$otp) {
    echo json_encode(["status" => false, "message" => "Email and OTP are required"]);
    exit;
}

$sql = "SELECT * FROM password_resets 
        WHERE email=? AND otp=? 
        AND created_at >= (NOW() - INTERVAL 5 MINUTE)";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ss", $email, $otp);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    echo json_encode(["status" => true, "message" => "OTP verified"]);
} else {
    echo json_encode(["status" => false, "message" => "Invalid or expired OTP"]);
}
?>
