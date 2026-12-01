import { LinkedInAbout } from '@/components/linkedin/LinkedInAbout'
import { LinkedInEducation } from '@/components/linkedin/LinkedInEducation'
import { LinkedInHeader } from '@/components/linkedin/LinkedInHeader'
import { LinkedInLatestPost } from '@/components/linkedin/LinkedInLatestPost'

const LINKEDIN_URL = 'https://www.linkedin.com/in/santimat/'
const LATEST_POST_URL = 'https://lnkd.in/p/dvEqTVB2'

export function LinkedInWindow() {
  return (
    <div className="flex flex-col gap-4">
      <LinkedInHeader profileUrl={LINKEDIN_URL} />
      <LinkedInAbout />
      <LinkedInLatestPost postUrl={LATEST_POST_URL} />
      <LinkedInEducation />
    </div>
  )
}

export default LinkedInWindow
