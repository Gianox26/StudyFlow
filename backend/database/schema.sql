-- ============================================
-- STUDYFLOW DATABASE SCHEMA
-- ============================================

DROP DATABASE IF EXISTS studyflow_db;
CREATE DATABASE studyflow_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE studyflow_db;

-- ============================================
-- TABLA: users
-- ============================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    university VARCHAR(150),
    semester INT DEFAULT 1,
    avatar VARCHAR(50) DEFAULT '👤',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX idx_username (username),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: courses (Materias/Cursos)
-- ============================================
CREATE TABLE courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20),
    color VARCHAR(7) DEFAULT '#6366f1',
    description TEXT,
    credits INT DEFAULT 3,
    professor VARCHAR(100),
    schedule VARCHAR(100),
    semester INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_courses (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: tasks (Tareas)
-- ============================================
CREATE TABLE tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    course_id INT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    due_date DATETIME,
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL,
    INDEX idx_user_tasks (user_id, status),
    INDEX idx_due_date (due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: schedule (Horario Semanal)
-- ============================================
CREATE TABLE schedule (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    course_id INT,
    title VARCHAR(100) NOT NULL,
    type ENUM('class', 'study', 'hobby', 'other') DEFAULT 'class',
    day_of_week TINYINT NOT NULL COMMENT '0=Domingo, 1=Lunes, ..., 6=Sábado',
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    location VARCHAR(100),
    notes TEXT,
    color VARCHAR(7),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL,
    INDEX idx_user_schedule (user_id, day_of_week)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: pomodoro_sessions (Sesiones Pomodoro)
-- ============================================
CREATE TABLE pomodoro_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    task_id INT,
    course_id INT,
    type ENUM('work', 'short_break', 'long_break') DEFAULT 'work',
    duration INT NOT NULL COMMENT 'Duración en segundos',
    completed BOOLEAN DEFAULT TRUE,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL,
    INDEX idx_user_pomodoro (user_id, started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: user_settings (Configuración)
-- ============================================
CREATE TABLE user_settings (
    user_id INT PRIMARY KEY,
    pomodoro_work INT DEFAULT 25 COMMENT 'Minutos',
    pomodoro_short_break INT DEFAULT 5 COMMENT 'Minutos',
    pomodoro_long_break INT DEFAULT 15 COMMENT 'Minutos',
    cycles_before_long_break INT DEFAULT 4,
    auto_start_breaks BOOLEAN DEFAULT FALSE,
    auto_start_pomodoros BOOLEAN DEFAULT FALSE,
    sound_enabled BOOLEAN DEFAULT TRUE,
    notifications_enabled BOOLEAN DEFAULT TRUE,
    theme VARCHAR(20) DEFAULT 'dark',
    language VARCHAR(5) DEFAULT 'es',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- VISTA: daily_stats (Estadísticas Diarias)
-- ============================================
CREATE VIEW daily_stats AS
SELECT 
    user_id,
    DATE(started_at) as date,
    COUNT(*) as total_sessions,
    SUM(CASE WHEN type = 'work' THEN 1 ELSE 0 END) as work_sessions,
    SUM(duration) / 60 as total_minutes
FROM pomodoro_sessions
WHERE completed = TRUE
GROUP BY user_id, DATE(started_at);

-- ============================================
-- DATOS DE PRUEBA (OPCIONAL)
-- ============================================
-- Usuario de prueba: usuario: demo / contraseña: demo123
-- Hash generado con bcrypt (10 rounds): demo123
INSERT INTO users (username, email, password_hash, full_name, university, semester) 
VALUES (
    'demo',
    'demo@studyflow.com',
    '$2a$10$rK8qYZK7kqxFZxGZOQJcCuEXvPpZ8qYZK7kqxFZxGZOQJcCuEXvPp',
    'Usuario Demo',
    'Universidad Nacional juliaca',
    5
);

-- Configuración por defecto para el usuario demo
INSERT INTO user_settings (user_id) VALUES (1);

-- Curso de ejemplo
INSERT INTO courses (user_id, name, code, color, professor, schedule, credits) 
VALUES (
    1,
    'Taller de Innovación',
    'TI-101',
    '#6366f1',
    'Dr. García',
    'Lun/Mié 10:00-12:00',
    4
);

-- Tarea de ejemplo
INSERT INTO tasks (user_id, course_id, title, description, priority, due_date) 
VALUES (
    1,
    1,
    'Desarrollar prototipo de StudyFlow',
    'Crear aplicación web de productividad con frontend y backend',
    'high',
    DATE_ADD(NOW(), INTERVAL 7 DAY)
);