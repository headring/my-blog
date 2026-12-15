import { next } from '@vercel/functions';

// Only the language-neutral entry point needs request-time negotiation.
export const config = { matcher: '/' };

function preferredLanguage(header) {
  const choices = header.split(',').map((part, index) => {
    const [tag, ...parameters] = part.trim().split(';');
    const quality = parameters.find(parameter => /^\s*q\s*=/i.test(parameter));
    const weight = quality ? Number(quality.split('=')[1]) : 1;
    return { tag: tag.trim().toLowerCase(), weight, index };
  }).filter(choice => choice.tag && Number.isFinite(choice.weight) && choice.weight > 0 && choice.weight <= 1)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);
  const language = choices[0]?.tag.split('-')[0];
  return language === 'en' || language === 'ja' ? language : 'ko';
}

export default function middleware(request) {
  const saved = request.headers.get('cookie')?.split(';').map(part => part.trim()).find(part => part.startsWith('blog_language='))?.slice('blog_language='.length);
  const language = ['ko', 'en', 'ja'].includes(saved) ? saved : preferredLanguage(request.headers.get('accept-language') || '');
  const headers = { 'Cache-Control': 'private, no-store', 'Vary': 'Accept-Language, Cookie' };
  if (language === 'ko') return next({ headers });
  const destination = new URL(request.url);
  destination.pathname = `/${language}/home/`;
  return new Response(null, { status: 307, headers: { ...headers, Location: destination.toString() } });
}
