CREATE DATABASE testdb;
USE testdb;

CREATE TABLE user_data (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    user_name VARCHAR(50) NOT NULL,
    user_password VARCHAR(50) NOT NULL
);

INSERT INTO user_data (user_name, user_password) VALUES ('testuser', 'testpass');