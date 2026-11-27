import { GENERATORS_BY_CATEGORY } from '../src/engine/index';
import type { CategoryId, Difficulty } from '../src/types/bilsem';

const difficulties: Difficulty[] = ['kolay', 'orta', 'zor'];
const iterations = 25;

let totalGenerated = 0;
const failures: string[] = [];

for (const [cat, fns] of Object.entries(GENERATORS_BY_CATEGORY) as [CategoryId, ((d: Difficulty) => any)[]][]) {
  for (const fn of fns) {
    for (const diff of difficulties) {
      for (let i = 0; i < iterations; i++) {
        totalGenerated++;
        try {
          const q = fn(diff);
          if (!q.prompt || q.prompt.trim().length < 5) {
            failures.push(`${cat}/${fn.name}/${diff}: empty prompt`);
          }
          if (!Array.isArray(q.options) || q.options.length !== 4) {
            failures.push(`${cat}/${fn.name}/${diff}: expected 4 options, got ${q.options?.length}`);
          }
          if (q.correctIndex < 0 || q.correctIndex > 3) {
            failures.push(`${cat}/${fn.name}/${diff}: invalid correctIndex ${q.correctIndex}`);
          }
          const optionKeys = new Set(q.options.map((o: any) => JSON.stringify(o.visual)));
          if (optionKeys.size !== 4) {
            failures.push(`${cat}/${fn.name}/${diff}: duplicate options detected (${optionKeys.size}/4 unique)`);
          }
          if (!q.hint || !q.explanation) {
            failures.push(`${cat}/${fn.name}/${diff}: missing hint/explanation`);
          }
        } catch (err) {
          failures.push(`${cat}/${fn.name}/${diff}: threw ${String(err)}`);
        }
      }
    }
  }
}

console.log(`Verified ${totalGenerated} generated BİLSEM questions across 23 generators x 3 difficulties.`);
if (failures.length > 0) {
  console.error(`FAILURES (${failures.length}):`);
  failures.slice(0, 20).forEach((f) => console.error('  -', f));
  process.exit(1);
} else {
  console.log('ALL CHECKS PASSED: 100% unique 4-option questions, valid answers, hints & explanations!');
}
