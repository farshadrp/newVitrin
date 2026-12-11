import Link from 'next/link';
import { storePath, stores } from '@/content/stores';

/** لینک صفحه صنف‌ها؛ صفحه‌ای که در آن هستیم (except) نشان داده نمی‌شود */
export function StoreLinks({ title, except, className }: { title: string; except?: string; className?: string }) {
  return (
    <section className={className} aria-labelledby="stores-title">
      <h2 id="stores-title">{title}</h2>
      <ul className="guild-tabs store-links">
        {stores.filter(store => store.slug !== except).map(store => <li key={store.slug}><Link href={storePath(store.slug)}>{store.title}</Link></li>)}
      </ul>
    </section>
  );
}
