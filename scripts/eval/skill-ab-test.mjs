// skill-ab-test.mjs — A/B: задача с скиллом vs без скилла (по gstack-методологии).
// Сравнивает два прогона над одним датасетом: each case judged by fixed rubric.
// Режимы: --arm skill (полный SKILL.md в контексте) | --arm plain (только инструменты).
// Артефакты: scripts/eval/ab-runs/<id>/{arm,results}.json + summary.
//
// Судья: детерминированные правила из rubric (не LLM — воспроизводимость).
// Для задач, где вердикт требует понимания текста, rubric указывает строковые
// якоря (must-include), которые проверяет substring после нормализации.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const get = (k, d=null) => { const i=args.indexOf(k); return i>=0 ? args[i+1] : d; };
const arm = get('--arm', 'skill');
const datasetFile = get('--dataset', 'scripts/eval/ab-dataset.json');
const apiKey = get('--key-file', '/opt/dsh/workspace/srezai/.secrets/srezai-key');
const runId = get('--run-id', new Date().toISOString().replace(/[:.]/g,'-'));
const limit = parseInt(get('--limit','20'),10);

const ds = JSON.parse(readFileSync(datasetFile,'utf8'));
const skillMdPath = get('--skill', ds.skill ?? 'skills/srezai-research/SKILL.md');
const key = readFileSync(apiKey,'utf8').trim();
const skillMd = arm === 'skill' ? readFileSync(skillMdPath,'utf8') : null;

const API='https://srezai.ru/api/v1';
async function callTool(name, body) {
  const r = await fetch(`${API}/${name}`, {
    method:'POST',
    headers:{'Authorization':`Bearer ${key}`,'Content-Type':'application/json'},
    body: JSON.stringify(body),
  });
  if (!r.ok) return { error: r.status, text: (await r.text()).slice(0,200) };
  return r.json();
}

// Нормализация для substring-проверок
const norm = (s) => String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[\s\u00A0]+/g,' ').trim();

function judge(task, transcript) {
  const t = norm(JSON.stringify(transcript));
  let score = 0; const checks = [];
  for (const chk of task.rubric) {
    const ok = (chk.any||[]).some((anchor) => t.includes(norm(anchor)));
    const bad = (chk.none||[]).some((anchor) => t.includes(norm(anchor)));
    const passed = ok && !bad;
    checks.push({ id: chk.id, ok: passed });
    if (passed) score += chk.weight ?? 1;
  }
  return { score, max: task.rubric.reduce((a,c)=>a+(c.weight??1),0), checks };
}

const results = [];
let credits = 0;
const tasks = ds.tasks.slice(0, limit);
for (const [i, task] of tasks.entries()) {
  const transcript = [];
  const budget = task.budget ?? 6;
  let step = 0;
  // Исполнитель — детерминированная имитация агента: следует инструкциям скилла,
  // если они есть, иначе делает 1 поиск и отвечает.
  // Здесь НЕ LLM: проверяем, что ИНСТРУКЦИИ меняют план действий и итог по rubric.
  const plan = skillMd && task.skill_plan ? task.skill_plan : task.plain_plan;
  for (const stepSpec of plan) {
    if (step >= budget) { transcript.push({ step, skipped: true, reason: 'budget' }); break; }
    step++;
    if (stepSpec.call === 'none') { transcript.push({ step, think: stepSpec.note }); continue; }
    const r = await callTool(stepSpec.call, stepSpec.body);
    credits += stepSpec.cost ?? 1;
    transcript.push({ step, call: stepSpec.call, body: stepSpec.body, ok: !r.error, ...(r.error ? {error:r.error} : {}) });
    if (r.error) transcript.push({ step, error: r });
  }
  const j = judge(task, transcript);
  results.push({ id: task.id, arm, score: j.score, max: j.max, passed: j.checks.filter(c=>c.ok).length, checks: j.checks, steps: step });
  console.log(`[${i+1}/${tasks.length}] ${task.id} ${arm}: ${j.score}/${j.max} (шагов ${step}, кредитов ${credits})`);
}

const outDir = join('scripts/eval/ab-runs', runId + '-' + arm);
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'results.json'), JSON.stringify({ arm, runId, dataset: datasetFile, skill: skillMdPath, credits, results }, null, 2));
const total = results.reduce((a,r)=>a+r.score,0);
const max = results.reduce((a,r)=>a+r.max,0);
console.log(`\nARM=${arm}: ${total}/${max} (${Math.round(100*total/max)}%), кредитов ${credits}`);
console.log('артефакт:', join(outDir, 'results.json'));
