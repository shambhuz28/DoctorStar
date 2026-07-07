import nodemailer from 'nodemailer'

const FORM_RECIPIENT = process.env.FORM_RECIPIENT_EMAIL || 'gaikwadshambhu24@gmail.com'

let transporter

function getTransporter() {
  if (transporter) return transporter

  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT || 587)
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS

  if (!host || !user || !pass) {
    throw new Error('Email service is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS.')
  }

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === 'true' || port === 465,
    auth: { user, pass },
  })

  return transporter
}

function getSender() {
  return process.env.MAIL_FROM || process.env.SMTP_USER
}

function compactRows(rows) {
  return rows
    .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
    .map(([label, value]) => label + ': ' + value)
    .join('\\n')
}

export async function sendApplicationEmail(application, resumeFile) {
  const text = compactRows([
    ['Form', 'Candidate application'],
    ['Applied For', application.jobTitle || 'General application'],
    ['Full Name', application.fullName],
    ['Email', application.email],
    ['Mobile', application.mobile],
    ['Current Location', application.currentLocation],
    ['Qualification', application.qualification],
    ['Specialization', application.specialization],
    ['Total Experience', application.totalExperience],
    ['Current Employer', application.currentEmployer],
    ['Current Salary', application.currentSalary],
    ['Expected Salary', application.expectedSalary],
    ['Notice Period', application.noticePeriod],
    ['Resume File', application.resumeName],
    ['Resume Access', application.resumeName ? 'View from the admin console' : 'Not uploaded'],
    ['Application ID', application.id || application._id],
  ])

  await getTransporter().sendMail({
    from: getSender(),
    to: FORM_RECIPIENT,
    replyTo: application.email,
    subject: 'New Star Recruiters application - ' + application.fullName,
    text,
    attachments: resumeFile ? [{ filename: resumeFile.originalname, content: resumeFile.buffer, contentType: resumeFile.mimetype }] : [],
  })
}

export async function sendContactEmail(contact) {
  const text = compactRows([
    ['Form', 'Contact enquiry'],
    ['Name', contact.fullName],
    ['Email', contact.email],
    ['Mobile', contact.mobile],
    ['Current Location', contact.currentLocation],
    ['Interest', contact.interest],
    ['Message', contact.message],
  ])

  await getTransporter().sendMail({
    from: getSender(),
    to: FORM_RECIPIENT,
    replyTo: contact.email,
    subject: 'New Star Recruiters contact enquiry - ' + contact.fullName,
    text,
  })
}
