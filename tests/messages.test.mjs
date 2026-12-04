import { describe, it, expect } from 'vitest';
import { loadSheetScript } from './load.mjs';

const { cleanMsg_ } = loadSheetScript();

describe('class message filter', () => {
  it('removes links', () => expect(cleanMsg_('look at https://evil.example/x and www.site.com')).not.toMatch(/https?:|www\./));
  it('removes emails', () => expect(cleanMsg_('mail me at kid@example.com')).not.toMatch(/@example/));
  it('removes phone numbers', () => expect(cleanMsg_('call 555-123-4567 now')).not.toMatch(/555/));
  it('cuts long messages at 200 characters', () => expect(cleanMsg_('a'.repeat(500)).length).toBeLessThanOrEqual(200));
  it('keeps a normal message', () => expect(cleanMsg_('Good luck on the quiz!')).toBe('Good luck on the quiz!'));
});
