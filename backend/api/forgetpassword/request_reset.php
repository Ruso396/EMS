<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

require_once("../../config/db.php");
require_once("../../phpmailer/PHPMailer.php");
require_once("../../phpmailer/SMTP.php");
require_once("../../phpmailer/Exception.php");

use PHPMailer\PHPMailer\PHPMailer;

$data = json_decode(file_get_contents("php://input"), true);
$email = $data['email'] ?? '';

if (!$email) {
    echo json_encode(["status" => false, "message" => "Email is required"]);
    exit;
}

// Check if email exists in admin_profiles
$sqlAdmin = "SELECT id FROM admin_profiles WHERE email = ?";
$stmtAdmin = $conn->prepare($sqlAdmin);
$stmtAdmin->bind_param("s", $email);
$stmtAdmin->execute();
$resultAdmin = $stmtAdmin->get_result();

// Check if email exists in employees
$sqlEmp = "SELECT emp_id FROM employees WHERE email = ?";
$stmtEmp = $conn->prepare($sqlEmp);
$stmtEmp->bind_param("s", $email);
$stmtEmp->execute();
$resultEmp = $stmtEmp->get_result();

if ($resultAdmin->num_rows === 0 && $resultEmp->num_rows === 0) {
    echo json_encode(["status" => false, "message" => "Email not found in any records"]);
    exit;
}

$role = $resultAdmin->num_rows > 0 ? "admin" : "employee";
$otp = rand(100000, 999999);

// Ensure password_resets table exists
$conn->query("CREATE TABLE IF NOT EXISTS password_resets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255),
    role ENUM('admin','employee'),
    otp VARCHAR(6),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)");

// Remove old OTP
$conn->query("DELETE FROM password_resets WHERE email='$email'");

// Insert new OTP
$sqlInsert = "INSERT INTO password_resets (email, role, otp) VALUES (?, ?, ?)";
$stmt2 = $conn->prepare($sqlInsert);
$stmt2->bind_param("sss", $email, $role, $otp);
$stmt2->execute();

// Send OTP mail
$mail = new PHPMailer(true);
try {
    $mail->isSMTP();
    $mail->Host = "smtp.gmail.com"; 
    $mail->SMTPAuth = true;
    $mail->Username = "pcstech2021@gmail.com"; 
    $mail->Password = "ndkx mmtq mhtz fxug"; 
    $mail->SMTPSecure = "tls";
    $mail->Port = 587;

    $mail->setFrom("pcstech2021@gmail.com", "EMS Support");
    $mail->addAddress($email);
    $mail->isHTML(true);
    $mail->Subject = "Password Reset OTP";
    $mail->Body = "<h3>Your OTP is <b>$otp</b></h3><p>Valid for 5 minutes.</p>";

    $mail->send();
    echo json_encode(["status" => true, "message" => "OTP sent to email"]);
} catch (Exception $e) {
    echo json_encode(["status" => false, "message" => "Mailer Error: " . $mail->ErrorInfo]);
}
?>
