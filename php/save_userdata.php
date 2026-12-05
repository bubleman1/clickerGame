<?php

$username = $_POST['username'];
$money = $_POST['money'];

if(empty($username)){
    echo "Username is required!";
    exit;
}

$conn = new mysqli("localhost", "root", "", "user_save_data");

if($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$check_sql = "SELECT id FROM users WHERE username = ?";
$stmt = $conn->prepare($check_sql);
$stmt->bind_param("s", $username);
$stmt->execute();
$stmt->store_result();

//Update if username already exists
if ($stmt->num_rows > 0) { 
    $update_sql = "UPDATE users SET money = ? WHERE username = ?";
    $update_stmt = $conn->prepare($update_sql);
    $update_stmt->bind_param("is", $money, $username);
    echo "$username money updated to $money";
}
//Create new user if they dont exist
else {
    $insert_sql = "INSERT INTO users (username, money) VALUES (?, ?)";
    $insert_stmt = $conn->prepare($insert_sql);
    $insert_stmt->bind_param("si", $username, $money);
    $insert_stmt->execute();
    echo "$username data created. Money updated to $money";
}

$stmt->close();
$conn->close();