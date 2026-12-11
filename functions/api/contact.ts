const allowedInterests = new Set([
  'Custom Software Design & Development',
  'Business Productivity Solutions',
  'Application Modernization',
  'Systems Integration & API Development',
  'Business Process Automation',
  'Cloud-Native Solutions',
  'AI-Powered Solutions',
  'Startup Product Development',
  'Digital Transformation',
  'AI Strategy & Enablement',
  'Technology Investment Optimization',
  'Technology Assessments & Advisory',
  'Engineering Excellence & Delivery',
  'AI-Enabled Engineering',
  'General Inquiry',
  "Not Sure — Let's Discuss",
]);

type ContactEnvironment = {
  MOCK_CONTACT_DELIVERY?: string;
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  PUSHOVER_TOKEN?: string;
  PUSHOVER_USER?: string;
};

type Inquiry = {
  name: string;
  email: string;
  phone: string;
  company: string;
  interest: string;
  message: string;
  turnstileToken: string;
};

function jsonResponse(body: { message: string }, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function parseInquiry(value: unknown): Inquiry | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const stringValue = (key: string): string => typeof input[key] === 'string' ? input[key].trim() : '';

  const inquiry = {
    name: stringValue('name'),
    email: stringValue('email'),
    phone: stringValue('phone'),
    company: stringValue('company'),
    interest: stringValue('interest'),
    message: stringValue('message'),
    turnstileToken: stringValue('turnstileToken'),
  };

  if (
    !inquiry.name ||
    inquiry.name.length > 120 ||
    !inquiry.email ||
    inquiry.email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email) ||
    inquiry.phone.length > 40 ||
    inquiry.company.length > 160 ||
    !allowedInterests.has(inquiry.interest) ||
    !inquiry.message ||
    inquiry.message.length > 5000
  ) {
    return null;
  }

  return inquiry;
}

export async function onRequestPost(context: {
  request: Request;
  env: ContactEnvironment;
}): Promise<Response> {
  const { request, env } = context;
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return jsonResponse({ message: 'Please submit the form using the website.' }, 415);
  }

  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > 16_384) {
    return jsonResponse({ message: 'Your inquiry is too large. Please shorten your message and try again.' }, 413);
  }

  let body: unknown;
  try {
    if (!request.body) {
      return jsonResponse({ message: 'We could not read your inquiry. Please check the form and try again.' }, 400);
    }
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > 16_384) {
        await reader.cancel();
        return jsonResponse({ message: 'Your inquiry is too large. Please shorten your message and try again.' }, 413);
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const rawBody = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    body = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ message: 'We could not read your inquiry. Please check the form and try again.' }, 400);
  }

  const inquiry = parseInquiry(body);
  if (!inquiry) {
    return jsonResponse({ message: 'Please check the required fields and try again.' }, 400);
  }
  const localMock =
    env.MOCK_CONTACT_DELIVERY === 'true' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(new URL(request.url).hostname);

  if (localMock) {
    return jsonResponse({
      message: "Thank you for reaching out! We've received your inquiry and look forward to exploring how we can help your business move forward.",
    }, 200);
  }

  if (!env.RESEND_API_KEY || !env.TURNSTILE_SECRET_KEY || !inquiry.turnstileToken) {
    return jsonResponse({
      message: 'The inquiry service is not available right now. Please email info@sicotechnologies.com directly.',
    }, 503);
  }

  let challengeResponse: Response;
  try {
    const challenge = new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: inquiry.turnstileToken,
    });
    const visitorIp = request.headers.get('CF-Connecting-IP');
    if (visitorIp) challenge.set('remoteip', visitorIp);
    challengeResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: challenge,
    });
  } catch {
    return jsonResponse({
      message: 'The security check is temporarily unavailable. Please try again or email info@sicotechnologies.com.',
    }, 502);
  }

  if (!challengeResponse.ok) {
    return jsonResponse({
      message: 'The security check is temporarily unavailable. Please try again or email info@sicotechnologies.com.',
    }, 502);
  }

  let challengeResult: { success?: boolean; hostname?: string };
  try {
    challengeResult = await challengeResponse.json() as { success?: boolean; hostname?: string };
  } catch {
    return jsonResponse({
      message: 'The security check is temporarily unavailable. Please try again or email info@sicotechnologies.com.',
    }, 502);
  }

  const requestHostname = new URL(request.url).hostname;
  if (
    challengeResult.success !== true ||
    challengeResult.hostname !== requestHostname ||
    !['sicotechnologies.com', 'www.sicotechnologies.com'].includes(requestHostname)
  ) {
    return jsonResponse({
      message: 'The security check expired or could not be verified. Please try again.',
    }, 400);
  }

  const timestamp = new Date().toISOString();
  const text = [
    'New business inquiry submitted through sicotechnologies.com.',
    '',
    `Full Name: ${inquiry.name}`,
    `Email Address: ${inquiry.email}`,
    `Phone Number: ${inquiry.phone || 'Not provided'}`,
    `Company Name: ${inquiry.company || 'Not provided'}`,
    `Area of Interest: ${inquiry.interest}`,
    '',
    'How Can We Help?',
    inquiry.message,
    '',
    `Received (UTC): ${timestamp}`,
  ].join('\n');

  let deliveryResponse: Response;
  try {
    deliveryResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'no-reply@sicotechnologies.com',
        to: ['info@sicotechnologies.com'],
        reply_to: inquiry.email,
        subject: 'SICO Technologies — New Business Inquiry',
        text,
      }),
    });
  } catch {
    return jsonResponse({
      message: 'We could not send your inquiry right now. Please try again or email info@sicotechnologies.com.',
    }, 502);
  }

  if (!deliveryResponse.ok) {
    return jsonResponse({
      message: 'We could not send your inquiry right now. Please try again or email info@sicotechnologies.com.',
    }, 502);
  }


  if (env.PUSHOVER_TOKEN && env.PUSHOVER_USER) {
    try {
      const pushoverResponse = await fetch(
        'https://api.pushover.net/1/messages.json',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            token: env.PUSHOVER_TOKEN,
            user: env.PUSHOVER_USER,
            title: 'SICO Technologies — New Inquiry',
            message: text.slice(0, 1024),
            sound: 'pushover',
          }),
        }
      );

      if (!pushoverResponse.ok) {
        console.error('[Pushover] Notification failed', {
          status: pushoverResponse.status,
          statusText: pushoverResponse.statusText,
        });
      } else {
        console.info('[Pushover] Notification accepted');
      }
    } catch (error) {
      console.error('[Pushover] Request failed', {
        message: error instanceof Error
          ? error.message
          : 'Unknown error',
      });
    }
  } else {
    console.warn('[Pushover] Configuration missing', {
      tokenConfigured: Boolean(env.PUSHOVER_TOKEN),
      userConfigured: Boolean(env.PUSHOVER_USER),
    });
  }

  return jsonResponse({
    message: "Thank you for reaching out! We've received your inquiry and look forward to exploring how we can help your business move forward.",
  }, 200);
}
