const db = require("./config/db");

const setup = async () => {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'student',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS mood_entries (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        mood VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS water_entries (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        amount INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS sleep_entries (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        hours DECIMAL NOT NULL,
        quality VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS stress_entries (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        level INTEGER NOT NULL CHECK (level >= 1 AND level <= 10),
        triggers TEXT[] DEFAULT '{}',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        doctor_name VARCHAR(255) NOT NULL,
        date DATE NOT NULL,
        time TIME NOT NULL,
        notes TEXT,
        status VARCHAR(50) DEFAULT 'Upcoming',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS ai_messages (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        role VARCHAR(10) NOT NULL CHECK (role IN ('user', 'ai')),
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS user_profiles (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        age INTEGER,
        height NUMERIC,
        weight NUMERIC,
        fitness_goals TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS user_rpg_stats (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        level INTEGER DEFAULT 1,
        xp INTEGER DEFAULT 0,
        hp INTEGER DEFAULT 100,
        mp INTEGER DEFAULT 100,
        last_xp_date DATE,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      ALTER TABLE user_rpg_stats
      ADD COLUMN IF NOT EXISTS last_xp_date DATE;
    `);

    await db.query(`
      ALTER TABLE user_profiles
      ADD COLUMN IF NOT EXISTS exam_week BOOLEAN DEFAULT FALSE;
    `);

    await db.query(`
      ALTER TABLE user_profiles
      ADD COLUMN IF NOT EXISTS department VARCHAR(20);
    `);

    await db.query(`
      ALTER TABLE user_profiles
      ADD COLUMN IF NOT EXISTS buddy_email VARCHAR(255);
    `);

    await db.query(`
      ALTER TABLE user_profiles
      ADD COLUMN IF NOT EXISTS late_night_mode BOOLEAN DEFAULT TRUE;
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS reminders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        medicine_name VARCHAR(255),
        dosage VARCHAR(100),
        remind_time TIME NOT NULL,
        repeat_daily BOOLEAN DEFAULT TRUE,
        notes TEXT,
        active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS reminder_logs (
        id SERIAL PRIMARY KEY,
        reminder_id INTEGER REFERENCES reminders(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        status VARCHAR(20) NOT NULL CHECK (status IN ('taken', 'skipped', 'snoozed')),
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS meditation_sessions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        duration_seconds INTEGER NOT NULL,
        stress_before INTEGER,
        stress_after INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS burnout_surveys (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        score INTEGER NOT NULL,
        percentage NUMERIC NOT NULL,
        answers INTEGER[] NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS wind_down_logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        caffeine_cutoff BOOLEAN DEFAULT FALSE,
        sleep_target NUMERIC DEFAULT 7.5,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS recovery_plans (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        band VARCHAR(50) NOT NULL,
        plan JSONB NOT NULL,
        started_on DATE DEFAULT CURRENT_DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS batch_checkins (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        department VARCHAR(20) NOT NULL,
        mood VARCHAR(50) NOT NULL,
        week_start DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (user_id, week_start)
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS buddy_alerts (
        id SERIAL PRIMARY KEY,
        from_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        to_email VARCHAR(255) NOT NULL,
        reason VARCHAR(100) NOT NULL,
        message TEXT,
        status VARCHAR(20) DEFAULT 'open',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS challenge_memberships (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS stretch_logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`CREATE INDEX IF NOT EXISTS idx_mood_user_created ON mood_entries (user_id, created_at DESC);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_water_user_created ON water_entries (user_id, created_at DESC);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_sleep_user_created ON sleep_entries (user_id, created_at DESC);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_stress_user_created ON stress_entries (user_id, created_at DESC);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_ai_user_created ON ai_messages (user_id, created_at ASC);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_appointments_user_date ON appointments (user_id, date, time);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_reminders_user ON reminders (user_id, active);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_meditation_user_created ON meditation_sessions (user_id, created_at DESC);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_burnout_user_created ON burnout_surveys (user_id, created_at DESC);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_wind_down_user_created ON wind_down_logs (user_id, created_at DESC);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_recovery_user_created ON recovery_plans (user_id, created_at DESC);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_batch_week_dept ON batch_checkins (week_start, department);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_buddy_to_email ON buddy_alerts (to_email, status);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_stretch_user_created ON stretch_logs (user_id, created_at DESC);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_reminder_logs_user_day ON reminder_logs (user_id, logged_at DESC);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);`);

    console.log("E-WELL database schema is ready.");
  } catch (error) {
    console.error("Database setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
};

setup();
