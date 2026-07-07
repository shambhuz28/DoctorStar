import { getPool } from '../db/connect.js'
import { isUuid } from './Job.js'

export const Application = {
  async findAll() {
    const { rows } = await getPool().query('SELECT * FROM applications ORDER BY created_at DESC')
    return rows.map(toApplication)
  },

  async findById(id) {
    if (!isUuid(id)) return null
    const { rows } = await getPool().query('SELECT * FROM applications WHERE id = $1', [id])
    return rows[0] ? toApplication(rows[0]) : null
  },
  async create(payload) {
    const values = toApplicationValues(payload)
    const { rows } = await getPool().query(
      `INSERT INTO applications (
        job_id, job_title, full_name, email, mobile, current_location, qualification,
        specialization, total_experience, current_employer, current_salary, expected_salary,
        notice_period, resume_name, resume_url, status
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12,
        $13, $14, $15, $16
      ) RETURNING *`,
      values,
    )
    return toApplication(rows[0])
  },

  async update(id, payload) {
    if (!isUuid(id)) return null
    const values = toApplicationValues(payload)
    const { rows } = await getPool().query(
      `UPDATE applications SET
        job_id = $1,
        job_title = $2,
        full_name = $3,
        email = $4,
        mobile = $5,
        current_location = $6,
        qualification = $7,
        specialization = $8,
        total_experience = $9,
        current_employer = $10,
        current_salary = $11,
        expected_salary = $12,
        notice_period = $13,
        resume_name = $14,
        resume_url = $15,
        status = $16,
        updated_at = now()
      WHERE id = $17
      RETURNING *`,
      [...values, id],
    )
    return rows[0] ? toApplication(rows[0]) : null
  },

  async delete(id) {
    if (!isUuid(id)) return null
    const { rows } = await getPool().query('DELETE FROM applications WHERE id = $1 RETURNING *', [id])
    return rows[0] ? toApplication(rows[0]) : null
  },
}

function toApplicationValues(payload) {
  return [
    isUuid(payload.jobId) ? payload.jobId : null,
    payload.jobTitle || '',
    payload.fullName,
    payload.email,
    payload.mobile,
    payload.currentLocation,
    payload.qualification,
    payload.specialization,
    payload.totalExperience,
    payload.currentEmployer || '',
    payload.currentSalary || '',
    payload.expectedSalary || '',
    payload.noticePeriod || '',
    payload.resumeName || '',
    payload.resumeUrl || '',
    payload.status || 'Applied',
  ]
}

function toApplication(row) {
  return {
    _id: row.id,
    id: row.id,
    jobId: row.job_id || '',
    jobTitle: row.job_title,
    fullName: row.full_name,
    email: row.email,
    mobile: row.mobile,
    currentLocation: row.current_location,
    qualification: row.qualification,
    specialization: row.specialization,
    totalExperience: row.total_experience,
    currentEmployer: row.current_employer,
    currentSalary: row.current_salary,
    expectedSalary: row.expected_salary,
    noticePeriod: row.notice_period,
    resumeName: row.resume_name,
    resumeUrl: row.resume_url || '',
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}
