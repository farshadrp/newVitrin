import { Closing } from '@/components/closing';
import { Guide } from '@/components/guide';
import { JsonLd } from '@/components/json-ld';
import { HandWriting } from '@/components/motion';
import { guideDescription, guideFaq, guideTitle } from '@/content/guide';
import { brand } from '@/content/site';
import { getPricing, getSettings } from '@/lib/db';
import { breadcrumb, orgId, organization, pageMeta } from '@/lib/seo';
import './guide.css';

const path = '/guide';
const url = `${brand.url}${path}`;

export const metadata = pageMeta({ title: `${guideTitle}، از قیمت تا سئو`, description: guideDescription, path, image: '/og/guide.jpg' });

export default async function GuidePage() {
  const [settings, pricing] = await Promise.all([getSettings(), getPricing()]);
  return (
    <main id="main">
      <JsonLd graph={[
        organization(settings.phone),
        { '@type': 'WebPage', '@id': url, url, name: guideTitle, description: guideDescription, inLanguage: 'fa-IR', publisher: { '@id': orgId } },
        breadcrumb({ name: guideTitle, path }),
        { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: guideFaq.map(item => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })) },
      ]} />
      <Guide pricing={pricing} />
      <Closing settings={settings} />
      <HandWriting />
    </main>
  );
}
