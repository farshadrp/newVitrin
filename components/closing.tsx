import { Hand } from '@/components/hand';
import { LeadForm } from '@/components/lead-form';
import { consultation, type Settings } from '@/content/site';

/** فرم مشاوره ته صفحه‌ها */
export function Closing({ settings }: { settings: Settings }) {
  return (
    <section id="consultation" className="closing" aria-labelledby="closing-title">
      <div className="shell closing-layout">
        <div>
          <h2 id="closing-title" className="hand hand-xl" data-write><Hand>ویترین بعدی مال شماست</Hand></h2>
          <p>{consultation.text}</p>
          <p className="closing-help">{consultation.help}</p>
        </div>
        <LeadForm phone={settings.phone} telegram={settings.telegram} askShop>
          <p className="form-intro">{consultation.short}</p>
        </LeadForm>
      </div>
    </section>
  );
}
