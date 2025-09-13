-- 数据库初始化脚本
-- 创建数据库
CREATE DATABASE IF NOT EXISTS boxarm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE boxarm;

-- 创建用户（可选）
-- CREATE USER IF NOT EXISTS 'boxarm_user'@'localhost' IDENTIFIED BY 'boxarm_password';
-- GRANT ALL PRIVILEGES ON boxarm.* TO 'boxarm_user'@'localhost';
-- FLUSH PRIVILEGES;

-- 设置时区
SET GLOBAL time_zone = '+08:00';

-- 显示数据库信息
SELECT DATABASE() as current_database;
SELECT @@time_zone as current_timezone;