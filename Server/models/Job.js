import { getPool } from '../db/connect.js'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export const Job = {
  async findAll() {
    const { rows } = await getPool().query('SELECT * FROM jobs ORDER BY created_at DESC')
    return rows.map(toJob)
  },

  async findById(id) {
    if (!isUuid(id)) return null
    const { rows } = await getPool().query('SELECT * FROM jobs WHERE id = $1', [id])
    return rows[0] ? toJob(rows[0]) : null
  },

  async create(payload) {
    const values = toJobValues(payload)
    const { rows } = await getPool().query(
      `INSERT INTO jobs (
        title, employer_name, state, city, location, department, job_type, career_level,
        qualification, specialty, experience, salary, gender, posted_date, description,
        skills, benefits, industry, vacancies
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13, $14, $15,
        $16, $17, $18, $19
      ) RETURNING *`,
      values,
    )
    return toJob(rows[0])
  },

  async update(id, payload) {
    if (!isUuid(id)) return null
    const values = toJobValues(payload)
    const { rows } = await getPool().query(
      `UPDATE jobs SET
        title = $1,
        employer_name = $2,
        state = $3,
        city = $4,
        location = $5,
        department = $6,
        job_type = $7,
        career_level = $8,
        qualification = $9,
        specialty = $10,
        experience = $11,
        salary = $12,
        gender = $13,
        posted_date = $14,
        description = $15,
        skills = $16,
        benefits = $17,
        industry = $18,
        vacancies = $19,
        updated_at = now()
      WHERE id = $20
      RETURNING *`,
      [...values, id],
    )
    return rows[0] ? toJob(rows[0]) : null
  },

  async delete(id) {
    if (!isUuid(id)) return null
    const { rows } = await getPool().query('DELETE FROM jobs WHERE id = $1 RETURNING id', [id])
    return rows[0] || null
  },
}

export function isUuid(id) {
  return UUID_PATTERN.test(String(id || ''))
}

function toJobValues(payload) {
  return [
    payload.title,
    payload.employerName,
    payload.state,
    payload.city,
    payload.location,
    payload.department,
    payload.jobType,
    payload.careerLevel || '',
    payload.qualification,
    payload.specialty || '',
    Number(payload.experience || 0),
    payload.salary,
    payload.gender || 'Any',
    payload.postedDate || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    payload.description,
    payload.skills || [],
    payload.benefits || [],
    payload.industry || 'Healthcare Services',
    Number(payload.vacancies || 1),
  ]
}

function toJob(row) {
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    employerName: row.employer_name,
    state: row.state,
    city: row.city,
    location: row.location,
    department: row.department,
    jobType: row.job_type,
    careerLevel: row.career_level,
    qualification: row.qualification,
    specialty: row.specialty,
    experience: row.experience,
    salary: row.salary,
    gender: row.gender,
    postedDate: row.posted_date,
    description: row.description,
    skills: row.skills || [],
    benefits: row.benefits || [],
    industry: row.industry,
    vacancies: row.vacancies,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}
