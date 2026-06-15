import { Injectable, Logger } from '@nestjs/common';

// ─── 50+ tech skill keyword bank ────────────────────────────────────────────
const SKILL_BANK = [
  // Languages
  'javascript','typescript','python','java','kotlin','swift','go','rust','c++','c#',
  'ruby','php','scala','r','dart','elixir','haskell','perl',
  // Frontend
  'react','vue','angular','svelte','nextjs','nuxtjs','html','css','tailwind',
  'bootstrap','jquery','redux','webpack','vite',
  // Backend
  'nodejs','nestjs','express','django','flask','fastapi','spring','rails','laravel',
  'graphql','rest','grpc',
  // Mobile
  'android','ios','flutter','react native','jetpack compose','swiftui',
  // Databases
  'postgresql','mysql','mongodb','redis','sqlite','cassandra','elasticsearch',
  'firebase','dynamodb','neo4j',
  // DevOps / Cloud
  'docker','kubernetes','aws','gcp','azure','terraform','ansible','jenkins',
  'github actions','ci/cd','nginx','linux',
  // AI / ML
  'tensorflow','pytorch','scikit-learn','pandas','numpy','llm','langchain',
  'openai','machine learning','deep learning','nlp','computer vision',
  // Tools
  'git','jira','figma','postman',
];

export interface TaggerResult {
  tags: string[];
  confidence: 'High' | 'Med' | 'Low';
  source: 'llm' | 'regex';
}

@Injectable()
export class AiTaggerService {
  private readonly logger = new Logger(AiTaggerService.name);
  private readonly ollamaUrl =
    process.env.OLLAMA_URL || 'http://localhost:11434';

  // ─── Main entry point ────────────────────────────────────────────────────
  async extractTags(resumeText: string): Promise<TaggerResult> {
    try {
      const tags = await this.callOllama(resumeText);
      if (tags && tags.length >= 3) {
        return { tags, confidence: 'High', source: 'llm' };
      }
      throw new Error('LLM returned too few tags');
    } catch (err) {
      this.logger.warn(`LLM failed (${err.message}), falling back to regex`);
      return this.regexFallback(resumeText);
    }
  }

  // ─── Primary: Ollama / llama3.2:1b ──────────────────────────────────────
  private async callOllama(text: string): Promise<string[]> {
    const prompt = `You are a technical recruiter AI. Extract skill tags from the following resume text.
Return ONLY a valid JSON array of 8-12 skill tag strings (lowercase, no explanation).
Example output: ["python","react","postgresql","docker","machine learning"]

Resume text:
"""
${text.slice(0, 3000)}
"""

JSON array:`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000); // 15 s timeout

    try {
      const res = await fetch(`${this.ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama3.2:1b',
          prompt,
          stream: false,
          options: { temperature: 0.1, num_predict: 200 },
        }),
        signal: controller.signal,
      });

      if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);

      const data = await res.json();
      const raw: string = data.response || '';

      // Extract the JSON array from the LLM response
      const match = raw.match(/\[.*?\]/s);
      if (!match) throw new Error('No JSON array in LLM response');

      const parsed = JSON.parse(match[0]);
      if (!Array.isArray(parsed)) throw new Error('Parsed value is not an array');

      // Sanitise: lowercase strings only
      return parsed
        .filter((t) => typeof t === 'string')
        .map((t: string) => t.toLowerCase().trim())
        .slice(0, 12);
    } finally {
      clearTimeout(timeout);
    }
  }

  // ─── Fallback: Regex keyword matching ───────────────────────────────────
  private regexFallback(text: string): TaggerResult {
    const lower = text.toLowerCase();
    const found: string[] = [];

    for (const skill of SKILL_BANK) {
      // Word-boundary safe matching
      const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = new RegExp(`(?<![a-z])${escaped}(?![a-z])`, 'i');
      if (pattern.test(lower)) found.push(skill);
    }

    // Deduplicate and cap at 12
    const unique = [...new Set(found)].slice(0, 12);

    const confidence: 'Med' | 'Low' = unique.length >= 5 ? 'Med' : 'Low';
    return { tags: unique, confidence, source: 'regex' };
  }
}
