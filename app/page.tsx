import Desktop from './components/Desktop'
import { siteConfig } from '@/config/siteConfig'

const { personal, social, seo, siteUrl } = siteConfig
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: `${personal.fullName} Portfolio`,
      url: `${siteUrl}/`,
    },
    {
      "@type": "ProfilePage",
      "@id": `${siteUrl}/#profile`,
      url: `${siteUrl}/`,
      description: seo.description,
      isPartOf: { "@id": `${siteUrl}/#website` },
      mainEntity: {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: personal.fullName,
        alternateName: personal.username,
        image: new URL(personal.avatar, siteUrl).href,
        description: seo.description,
        sameAs: [social.github, social.linkedin, social.twitter, social.leetcode],
        knowsAbout: ["Software Engineering", "Machine Learning", "Computer Vision", "Full-Stack Development"],
      },
    },
  ],
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <Desktop />
    </>
  )
}
