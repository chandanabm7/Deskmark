import { describe, expect, it } from 'vitest';
import { TEMPLATES, filterTemplates, getTemplate } from './registry';
import { FONT_PAIRS } from './fontPairs';

describe('template registry', () => {
  it('has 16 templates with unique ids and required fields', () => {
    expect(TEMPLATES).toHaveLength(16);
    const ids = new Set(TEMPLATES.map((template) => template.id));
    expect(ids.size).toBe(16);
    for (const template of TEMPLATES) {
      expect(template.name.length).toBeGreaterThan(1);
      expect(template.defaultAccent).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(FONT_PAIRS.some((pair) => pair.id === template.fonts)).toBe(true);
      expect(template.supports.invoice || template.supports.quote).toBe(true);
    }
  });

  it('filters templates by category', () => {
    expect(filterTemplates('all')).toHaveLength(16);
    expect(filterTemplates('quote').length).toBeGreaterThan(0);
    expect(filterTemplates('gst').every((template) => template.supports.gst)).toBe(true);
  });

  it('falls back to the first template for an unknown id', () => {
    expect(getTemplate('missing').id).toBe(TEMPLATES[0]?.id);
  });
});
