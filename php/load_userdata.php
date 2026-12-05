<?php
$username = $_GET['username'];

$conn = new mysqli("localhost", "root", "", "user_save_data");

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$sql = "SELECT money FROM users WHERE username = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $username);
$stmt->execute();
$stmt->bind_result($money);
$stmt->fetch();

echo $money;

$stmt->close();
$conn->close();
?>