/* Footer "Credentials" block. Edited in Bossman → Settings → Footer & Contacts and stored as
   JSON in the `footerCredentials` setting; the defaults apply until it is first saved. */

export interface FooterMembership {
  title: string;
  text: string;
  image: string;
  visible: boolean;
}

export interface FooterCertification {
  code: string;
  year: string;
  label: string;
  /** Logo URL. Without one the footer draws a plain seal with the number and year. */
  image: string;
  visible: boolean;
}

export interface FooterCredentials {
  visible: boolean;
  heading: string;
  memberships: FooterMembership[];
  showCertifications: boolean;
  certifications: FooterCertification[];
}

export const FOOTER_CREDENTIALS_KEY = 'footerCredentials';

export const DEFAULT_FOOTER_CREDENTIALS: FooterCredentials = {
  visible: true,
  heading: 'Credentials',
  memberships: [
    {
      title: 'BASIS Member',
      text: 'Bangladesh Association of Software & Information Services',
      image: '/img/basis-member-logo.png',
      visible: true,
    },
    {
      title: 'D-U-N-S® Registered',
      text: 'Dun & Bradstreet · 66-731-2434',
      image: '/img/duns-registered-seal.png',
      visible: true,
    },
  ],
  showCertifications: true,
  certifications: [
    {
      code: '9001',
      year: '2015',
      label: 'Quality',
      image: '/img/certifications/iso-9001.webp',
      visible: true,
    },
    {
      code: '14001',
      year: '2015',
      label: 'Environment',
      image: '/img/certifications/iso-14001.webp',
      visible: true,
    },
    {
      code: '27001',
      year: '2022',
      label: 'Info Security',
      image: '/img/certifications/iso-27001.webp',
      visible: true,
    },
  ],
};

export function parseFooterCredentials(value?: string): FooterCredentials {
  if (!value) return DEFAULT_FOOTER_CREDENTIALS;
  try {
    const saved = JSON.parse(value);
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
      return DEFAULT_FOOTER_CREDENTIALS;
    }
    const merged = { ...DEFAULT_FOOTER_CREDENTIALS, ...saved };
    return {
      ...merged,
      memberships: Array.isArray(merged.memberships) ? merged.memberships : [],
      certifications: Array.isArray(merged.certifications) ? merged.certifications : [],
    };
  } catch {
    return DEFAULT_FOOTER_CREDENTIALS;
  }
}
