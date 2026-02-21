// Upload the .exe to Blink Storage and print the public URL
import { createClient } from '@blinkdotnew/sdk'
import { readFileSync } from 'fs'

const PROJECT_ID = 'codepilot-ai-studio-994uoa7i'
const PUBLISHABLE_KEY = 'blnk_pk_3FsqXb87niq-2ZoQpM3kZ1C33yoIuX_m'

const blink = createClient({
  projectId: PROJECT_ID,
  publishableKey: PUBLISHABLE_KEY,
})

const EXE_PATH = '/home/user/dist/download/CodePilot AI Studio.exe'

console.log('Reading .exe file...')
const fileBuffer = readFileSync(EXE_PATH)
const file = new File([fileBuffer], 'CodePilot AI Studio.exe', {
  type: 'application/octet-stream'
})
console.log(`File size: ${(file.size / 1024 / 1024).toFixed(1)} MB`)

console.log('Uploading to Blink Storage...')
try {
  const { publicUrl } = await blink.storage.upload(
    file,
    'releases/CodePilot-AI-Studio-Setup-1.0.0.exe'
  )
  console.log('\n✅ Upload successful!')
  console.log('Public URL:', publicUrl)
} catch (err) {
  console.error('Upload failed:', err.message)
}
