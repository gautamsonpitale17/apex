export async function readJson(req) {
  if (req?.body && typeof req.body === 'object') return req.body

  const contentType = String(req.headers?.['content-type'] || '')
  if (!contentType.toLowerCase().includes('application/json')) {
    throw Object.assign(new Error('Expected application/json'), { statusCode: 415 })
  }

  const raw = await new Promise((resolve, reject) => {
    let data = ''
    req.setEncoding('utf8')
    req.on('data', (chunk) => (data += chunk))
    req.on('end', () => resolve(data))
    req.on('error', reject)
  })

  if (!raw) return {}
  try {
    return JSON.parse(raw)
  } catch {
    throw Object.assign(new Error('Invalid JSON'), { statusCode: 400 })
  }
}

