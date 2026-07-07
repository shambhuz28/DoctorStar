import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import crypto from 'crypto'
import path from 'path'

let s3Client

function getS3Client() {
  if (s3Client) return s3Client

  const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION
  if (!region) {
    throw new Error('AWS_REGION is required for resume uploads.')
  }

  s3Client = new S3Client({
    region,
    credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  }
  })

  return s3Client
}

function getBucketName() {
  const bucket = process.env.AWS_S3_BUCKET
  if (!bucket) {
    throw new Error('AWS_S3_BUCKET is required for resume uploads.')
  }

  return bucket
}

function createResumeKey(originalName) {
  const extension = path.extname(originalName || '').toLowerCase()
  const safeName = path
    .basename(originalName || 'resume', extension)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80) || 'resume'
  const prefix = (process.env.AWS_S3_RESUME_PREFIX || 'resumes').replace(/^\/+|\/+$/g, '')
  const uniquePart = crypto.randomUUID()

  return `${prefix}/${new Date().toISOString().slice(0, 10)}/${uniquePart}-${safeName}${extension}`
}

export async function uploadResumeToS3(file) {
  if (!file) return ''

  const bucket = getBucketName()
  const key = createResumeKey(file.originalname)

  await getS3Client().send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype || 'application/octet-stream',
  }))

  return key
}

export function getResumeObjectKey(resumeReference) {
  if (!resumeReference) return ''

  const publicBaseUrl = process.env.AWS_S3_PUBLIC_BASE_URL?.replace(/\/+$/g, '')
  if (publicBaseUrl && resumeReference.startsWith(publicBaseUrl + '/')) {
    return decodeURIComponent(resumeReference.slice(publicBaseUrl.length + 1))
  }

  try {
    const url = new URL(resumeReference)
    return decodeURIComponent(url.pathname.replace(/^\/+/, ''))
  } catch {
    return resumeReference.replace(/^\/+/, '')
  }
}

export async function getSignedResumeUrl(resumeReference) {
  const key = getResumeObjectKey(resumeReference)
  if (!key) return ''

  const expiresIn = Number(process.env.AWS_S3_SIGNED_URL_EXPIRES_SECONDS || 3600)
  const command = new GetObjectCommand({
    Bucket: getBucketName(),
    Key: key,
  })

  return getSignedUrl(getS3Client(), command, { expiresIn })
}

export async function deleteResumeFromS3(objectUrl) {
  const key = getResumeObjectKey(objectUrl)
  if (!key) return

  await getS3Client().send(new DeleteObjectCommand({
    Bucket: getBucketName(),
    Key: key,
  }))
}
