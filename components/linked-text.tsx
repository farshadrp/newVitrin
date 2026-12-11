import Link from 'next/link';

/** متن با لینک داخل خط، به شکل [نوشته](/آدرس) */
export function LinkedText({ children }: { children: string }) {
  return children.split(/(\[[^\]]+\]\([^)]+\))/).map((part, index) => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    return link ? <Link key={index} className="text-link" href={link[2]!}>{link[1]}</Link> : part;
  });
}
