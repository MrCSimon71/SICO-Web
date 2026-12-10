type PagesContext = {
  request: Request;
  next: () => Promise<Response>;
};

export async function onRequest({ request, next }: PagesContext): Promise<Response> {
  const url = new URL(request.url);
  const isSicoHost = ['sicotechnologies.com', 'www.sicotechnologies.com'].includes(url.hostname);

  if (isSicoHost && (url.hostname === 'www.sicotechnologies.com' || url.protocol !== 'https:')) {
    url.protocol = 'https:';
    url.hostname = 'sicotechnologies.com';
    return Response.redirect(url, 301);
  }

  return next();
}
