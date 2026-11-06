/**
 * DeepL translation client.
 * Free tier: 500K chars/month. Highest quality MT currently available.
 *
 * API docs: https://developers.deepl.com/docs
 *
 * Returns the input string untouched if the key is missing — safe default
 * for i18n paths where a missing translation would break rendering.
 */

function key(): string {
  return process.env.DEEPL_API_KEY || "";
}

function baseUrl(): string {
  // Free tier keys end with ":fx"
  const k = key();
  return k.endsWith(":fx")
    ? "https://api-free.deepl.com/v2"
    : "https://api.deepl.com/v2";
}

export type Lang = "TR" | "EN" | "DE" | "FR" | "ES" | "IT" | "PT-PT" | "PT-BR" | "NL" | "PL" | "RU" | "JA" | "ZH" | "AR";

export interface TranslateOptions {
  sourceLang?: Lang;
  formality?: "default" | "more" | "less";
  preserveFormatting?: boolean;
}

/**
 * Translate one string. Returns the original if the key is missing or
 * the API errors — never throws.
 */
export async function translate(text: string, targetLang: Lang, opts: TranslateOptions = {}): Promise<string> {
  const k = key();
  if (!k || !text) return text;

  const params = new URLSearchParams();
  params.append("text", text);
  params.append("target_lang", targetLang);
  if (opts.sourceLang) params.append("source_lang", opts.sourceLang);
  if (opts.formality) params.append("formality", opts.formality);
  if (opts.preserveFormatting) params.append("preserve_formatting", "1");

  try {
    const r = await fetch(`${baseUrl()}/translate`, {
      method: "POST",
      headers: {
        Authorization: `DeepL-Auth-Key ${k}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
      next: { revalidate: 86400 }, // cache 1 day — translations are stable
    });
    if (!r.ok) return text;
    const data = await r.json() as { translations?: Array<{ text: string }> };
    return data.translations?.[0]?.text ?? text;
  } catch {
    return text;
  }
}

/**
 * Batch-translate up to 50 strings in one request (DeepL hard limit).
 * Returns inputs unchanged on failure.
 */
export async function translateBatch(texts: string[], targetLang: Lang, opts: TranslateOptions = {}): Promise<string[]> {
  const k = key();
  if (!k || !texts.length) return texts;

  const results: string[] = [];
  for (let i = 0; i < texts.length; i += 50) {
    const chunk = texts.slice(i, i + 50);
    const params = new URLSearchParams();
    for (const t of chunk) params.append("text", t);
    params.append("target_lang", targetLang);
    if (opts.sourceLang) params.append("source_lang", opts.sourceLang);
    if (opts.formality) params.append("formality", opts.formality);
    if (opts.preserveFormatting) params.append("preserve_formatting", "1");

    try {
      const r = await fetch(`${baseUrl()}/translate`, {
        method: "POST",
        headers: {
          Authorization: `DeepL-Auth-Key ${k}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      });
      if (!r.ok) {
        results.push(...chunk);
        continue;
      }
      const data = await r.json() as { translations?: Array<{ text: string }> };
      results.push(...(data.translations?.map((t) => t.text) ?? chunk));
    } catch {
      results.push(...chunk);
    }
  }
  return results;
}

/** Quota & usage — handy for cost dashboards. */
export async function fetchUsage(): Promise<{ characterCount: number; characterLimit: number } | null> {
  const k = key();
  if (!k) return null;
  try {
    const r = await fetch(`${baseUrl()}/usage`, {
      headers: { Authorization: `DeepL-Auth-Key ${k}` },
    });
    if (!r.ok) return null;
    const data = await r.json() as { character_count: number; character_limit: number };
    return { characterCount: data.character_count, characterLimit: data.character_limit };
  } catch {
    return null;
  }
}
