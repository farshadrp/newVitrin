/** لینک سایت‌های بیرونی با utm_source، تا در آمارشان معلوم شود بازدید از نیوویترین آمده. */
export function withUtm(href: string) {
  const url = new URL(href);
  url.searchParams.set('utm_source', 'newvitrin');
  return url.href;
}
