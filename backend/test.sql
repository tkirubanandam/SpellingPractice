-- SQL for test table
CREATE TABLE IF NOT EXISTS test (
    date DATE NOT NULL,
    test_no SERIAL NOT NULL,
    user_name VARCHAR(50) NOT NULL,
    results JSONB NOT NULL,
    no_of_correct_answers INTEGER NOT NULL,
    PRIMARY KEY (date, test_no)
);

-- SQL for volleyball clinics table
CREATE TABLE IF NOT EXISTS volleyball_clinics (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    clubName VARCHAR(255) NOT NULL,
    address VARCHAR(500) NOT NULL,
    time TIME NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
