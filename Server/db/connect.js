import { Pool } from 'pg'

let pool

export async function connectDB() {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL

  if (!connectionString) {
    throw new Error('DATABASE_URL is required. Configure PostgreSQL before starting the API.')
  }

  pool = new Pool({
    connectionString,
    ssl: process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: false } : undefined,
  })

  await pool.query('SELECT 1')
  await ensureSchema()
  console.log('PostgreSQL connected')

  return pool
}

export function getPool() {
  if (!pool) {
    throw new Error('PostgreSQL pool has not been initialized.')
  }

  return pool
}

async function ensureSchema() {
  await pool.query('CREATE EXTENSION IF NOT EXISTS pgcrypto')

  await pool.query(`
    CREATE TABLE IF NOT EXISTS jobs (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      title text NOT NULL,
      employer_name text NOT NULL,
      state text NOT NULL,
      city text NOT NULL,
      location text NOT NULL,
      department text NOT NULL,
      job_type text NOT NULL,
      career_level text DEFAULT '',
      qualification text NOT NULL,
      specialty text DEFAULT '',
      experience integer NOT NULL DEFAULT 0,
      salary text NOT NULL,
      gender text DEFAULT 'Any',
      posted_date text NOT NULL,
      description text NOT NULL,
      skills text[] NOT NULL DEFAULT '{}',
      benefits text[] NOT NULL DEFAULT '{}',
      industry text DEFAULT 'Healthcare Services',
      vacancies integer NOT NULL DEFAULT 1,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS applications (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      job_id uuid REFERENCES jobs(id) ON DELETE SET NULL,
      job_title text DEFAULT '',
      full_name text NOT NULL,
      email text NOT NULL,
      mobile text NOT NULL,
      current_location text NOT NULL,
      qualification text NOT NULL,
      specialization text NOT NULL,
      total_experience text NOT NULL,
      current_employer text DEFAULT '',
      current_salary text DEFAULT '',
      expected_salary text DEFAULT '',
      notice_period text DEFAULT '',
      resume_name text DEFAULT '',
      resume_url text DEFAULT '',
      status text NOT NULL DEFAULT 'Applied',
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `)

  await pool.query("ALTER TABLE applications ADD COLUMN IF NOT EXISTS resume_url text DEFAULT ''")
}

