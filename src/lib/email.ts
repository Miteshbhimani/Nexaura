export interface EmailConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
}

interface EmailEnv {
  VITE_EMAILJS_SERVICE_ID?: string;
  VITE_EMAILJS_TEMPLATE_ID?: string;
  VITE_EMAILJS_PUBLIC_KEY?: string;
}

/** Reads EmailJS credentials at call time so tests and drafts can control them. */
export function getEmailConfig(env: EmailEnv = import.meta.env as EmailEnv): EmailConfig | null {
  const { VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY } = env;
  if (!VITE_EMAILJS_SERVICE_ID || !VITE_EMAILJS_TEMPLATE_ID || !VITE_EMAILJS_PUBLIC_KEY) {
    return null;
  }
  return {
    serviceId: VITE_EMAILJS_SERVICE_ID,
    templateId: VITE_EMAILJS_TEMPLATE_ID,
    publicKey: VITE_EMAILJS_PUBLIC_KEY,
  };
}

/**
 * Narrow, mockable delivery boundary. EmailJS is imported on the send path only,
 * so the contact form's first load does not pay for it.
 */
export async function deliverEnquiry(
  config: EmailConfig,
  params: Record<string, string>,
): Promise<void> {
  const { send } = await import('@emailjs/browser');
  await send(config.serviceId, config.templateId, params, { publicKey: config.publicKey });
}
