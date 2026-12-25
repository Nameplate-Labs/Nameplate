export const RESERVED = new Set(`
home index app editor edit preview live new create onboarding dashboard settings account profile profiles me user users
login logout signin signout signup register auth oauth callback session discord verify
nameplate cardinal pinboard parallax shared engine engines api cdn static assets public media uploads files img images js css fonts
terms privacy cookies legal dmca copyright about help support contact docs faq blog news status roadmap changelog pricing billing premium
admin administrator root system mod moderator staff official team owner security abuse report
404 403 500 error null undefined search explore discover www mail ftp dev test demo sitemap robots favicon manifest
`.trim().split(/\s+/));

const PATTERN = /^[a-z0-9][a-z0-9_-]{2,19}$/;

export const normalizeName = (name: unknown) => String(name ?? "").trim().toLowerCase();

export function isAllowedName(name: unknown) {
  const n = normalizeName(name);
  return PATTERN.test(n) && !RESERVED.has(n);
}
