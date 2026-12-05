#!/usr/bin/env node

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const VALID_TOP_LEVEL_KEYS = new Set([
  'type',
  'priority',
  'moderators_exempt',
  'author',
  'title',
  'body',
  'url',
  'domain',
  'media_author',
  'media_author_url',
  'media_title',
  'media_description',
  'flair_text',
  'flair_css_class',
  'flair_template_id',
  'crosspost_subreddit',
  'crosspost_title',
  'crosspost_body',
  'parent_submission',
  'reports',
  'body_longer_than',
  'body_shorter_than',
  'is_top_level',
  'is_edited',
  'is_gallery',
  'is_poll',
  'is_original_content',
  'standard',
  'action',
  'action_reason',
  'comment',
  'comment_stickied',
  'comment_locked',
  'modmail',
  'modmail_subject',
  'message',
  'message_subject',
  'set_flair',
  'overwrite_flair',
  'set_sticky',
  'set_locked',
  'set_nsfw',
  'set_spoiler',
  'set_contest_mode',
  'set_original_content',
  'set_suggested_sort'
]);

const VALID_TYPES = new Set([
  'submission',
  'text submission',
  'link submission',
  'crosspost submission',
  'gallery submission',
  'poll submission',
  'comment',
  'any'
]);

const VALID_ACTIONS = new Set(['approve', 'remove', 'spam', 'filter', 'report']);

const VALID_PLACEHOLDERS = new Set([
  'author',
  'body',
  'domain',
  'kind',
  'match',
  'media_author',
  'media_author_url',
  'media_description',
  'media_title',
  'permalink',
  'subreddit',
  'title',
  'url'
]);

const SENSITIVE_CRITICISM_TERMS = [
  'scam',
  'fraud',
  'lawsuit',
  'chargeback',
  'data breach',
  'alternative to',
  'switching from',
  'terrible',
  'sucks',
  'overpriced'
];

function collectYamlFiles(targets) {
  const files = [];
  for (const target of targets) {
    const abs = resolve(process.cwd(), target);
    const st = statSync(abs);
    if (st.isDirectory()) {
      for (const entry of readdirSync(abs, { withFileTypes: true })) {
        const next = join(abs, entry.name);
        if (entry.isDirectory()) {
          files.push(...collectYamlFiles([next]));
        } else if (extname(entry.name) === '.yaml' || extname(entry.name) === '.yml') {
          files.push(next);
        }
      }
    } else {
      files.push(abs);
    }
  }
  return files;
}

function splitRuleBlocks(content) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let current = [];
  let startLine = 1;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^---\s*$/.test(line)) {
      if (current.some((l) => l.trim() && !l.trim().startsWith('#'))) {
        blocks.push({ startLine, lines: current });
      }
      current = [];
      startLine = i + 2;
    } else {
      current.push(line);
    }
  }

  if (current.some((l) => l.trim() && !l.trim().startsWith('#'))) {
    blocks.push({ startLine, lines: current });
  }

  return blocks;
}

function stripSearchModifiers(rawKey) {
  const withoutNegation = rawKey.replace(/^~/, '').trim();
  const base = withoutNegation.split(/\s*\(/)[0].trim();
  return base;
}

function isValidTopLevelKey(baseKey) {
  if (VALID_TOP_LEVEL_KEYS.has(baseKey)) return true;
  if (baseKey.includes('+')) {
    const parts = baseKey.split('+').map((p) => p.trim());
    return parts.length > 1 && parts.every((p) => VALID_TOP_LEVEL_KEYS.has(p));
  }
  return false;
}

function checkBalancedQuotesAndBrackets(line) {
  let inSingle = false;
  let inDouble = false;
  let escaped = false;
  let parenDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && inDouble) {
      escaped = true;
      continue;
    }
    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      continue;
    }
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
      continue;
    }
    if (inSingle || inDouble) continue;
    if (ch === '#') break;
    if (ch === '(') parenDepth += 1;
    else if (ch === ')') parenDepth -= 1;
    else if (ch === '[') bracketDepth += 1;
    else if (ch === ']') bracketDepth -= 1;

    if (parenDepth < 0) return 'Unmatched closing parenthesis ")"';
    if (bracketDepth < 0) return 'Unmatched closing bracket "]"';
  }

  if (inDouble) return 'Unclosed double quote (")';
  if (inSingle) return "Unclosed single quote (')";
  if (parenDepth !== 0) return 'Unclosed parenthesis "("';
  if (bracketDepth !== 0) return 'Unclosed bracket "["';
  return null;
}

function validatePlaceholders(text) {
  const errors = [];
  let idx = 0;
  while (idx < text.length) {
    const open = text.indexOf('{{', idx);
    if (open === -1) break;
    const close = text.indexOf('}}', open + 2);
    if (close === -1) {
      errors.push('Unclosed placeholder "{{"');
      break;
    }
    const name = text.slice(open + 2, close).trim();
    const isMatchIndexed = /^match-\d+$/.test(name) || /^match-[a-z_]+$/.test(name);
    if (!VALID_PLACEHOLDERS.has(name) && !isMatchIndexed) {
      errors.push(`Invalid AutoModerator placeholder "{{${name}}}"`);
    }
    idx = close + 2;
  }
  return errors;
}

export function validateAutoModContent(content, filename = 'automoderator.yaml') {
  const errors = [];
  const warnings = [];
  const blocks = splitRuleBlocks(content);

  if (blocks.length === 0) {
    errors.push(`${filename}: No AutoModerator rule blocks found (rules must be separated by ---).`);
    return { errors, warnings, ruleCount: 0 };
  }

  blocks.forEach((block, index) => {
    const ruleNum = index + 1;
    let inBlockScalar = false;
    let blockScalarIndent = 0;
    let currentAction = '';
    let hasActionOrSetter = false;
    let hasReportsCheck = false;
    const blockText = block.lines.join('\n');

    for (const phErr of validatePlaceholders(blockText)) {
      errors.push(`${filename} (rule #${ruleNum}, line ${block.startLine}): ${phErr}`);
    }

    for (let i = 0; i < block.lines.length; i += 1) {
      const line = block.lines[i];
      const lineNum = block.startLine + i;
      const trimmed = line.trim();

      if (!trimmed || trimmed.startsWith('#')) continue;

      const indent = line.length - line.trimStart().length;
      if (inBlockScalar) {
        if (indent > blockScalarIndent) {
          continue;
        }
        inBlockScalar = false;
      }

      const balanceErr = checkBalancedQuotesAndBrackets(line);
      if (balanceErr) {
        errors.push(`${filename} (rule #${ruleNum}, line ${lineNum}): ${balanceErr}`);
      }

      if (indent === 0) {
        const colonIdx = line.indexOf(':');
        if (colonIdx === -1) {
          errors.push(`${filename} (rule #${ruleNum}, line ${lineNum}): Expected "key: value" at top level.`);
          continue;
        }
        const rawKey = line.slice(0, colonIdx).trim();
        const rawVal = line.slice(colonIdx + 1).trim();
        const baseKey = stripSearchModifiers(rawKey);

        if (!isValidTopLevelKey(baseKey)) {
          errors.push(`${filename} (rule #${ruleNum}, line ${lineNum}): Unknown AutoModerator key "${baseKey}".`);
          continue;
        }

        if (rawVal === '|' || rawVal === '>') {
          inBlockScalar = true;
          blockScalarIndent = indent;
        }

        const unquotedVal = rawVal.replace(/^["']|["']$/g, '').trim();

        if (baseKey === 'type' && unquotedVal && !VALID_TYPES.has(unquotedVal)) {
          errors.push(`${filename} (rule #${ruleNum}, line ${lineNum}): Invalid type "${unquotedVal}".`);
        }

        if (baseKey === 'action') {
          currentAction = unquotedVal;
          hasActionOrSetter = true;
          if (!VALID_ACTIONS.has(unquotedVal)) {
            errors.push(`${filename} (rule #${ruleNum}, line ${lineNum}): Invalid action "${unquotedVal}".`);
          }
        }

        if (
          baseKey === 'comment' ||
          baseKey === 'modmail' ||
          baseKey === 'message' ||
          baseKey.startsWith('set_')
        ) {
          hasActionOrSetter = true;
        }

        if (baseKey === 'reports') {
          hasReportsCheck = true;
        }
      }
    }

    if (!hasActionOrSetter) {
      warnings.push(`${filename} (rule #${ruleNum}, line ${block.startLine}): Rule has no action, comment, modmail, or set_* directive.`);
    }

    // Check for silent censorship anti-patterns
    if (currentAction === 'remove' || currentAction === 'spam') {
      const lowerBlock = blockText.toLowerCase();
      const matchedSensitive = SENSITIVE_CRITICISM_TERMS.find((term) => lowerBlock.includes(term));
      if (matchedSensitive) {
        errors.push(
          `${filename} (rule #${ruleNum}, line ${block.startLine}): Silent-censorship anti-pattern detected (action: ${currentAction} on "${matchedSensitive}"). Use action: filter for transparent modqueue review.`
        );
      }
      if (hasReportsCheck && currentAction === 'remove') {
        errors.push(
          `${filename} (rule #${ruleNum}, line ${block.startLine}): Report-threshold rule uses action: remove (vulnerable to report brigading). Use action: filter instead.`
        );
      }
    }
  });

  return { errors, warnings, ruleCount: blocks.length };
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
    process.stdout.write(
      'Usage: node scripts/validate-automod.mjs <file-or-dir> [...more]\n'
    );
    process.exit(args.length === 0 ? 1 : 0);
  }

  let files;
  try {
    files = collectYamlFiles(args);
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    process.exit(1);
  }

  if (files.length === 0) {
    process.stderr.write('Error: No .yaml or .yml files found.\n');
    process.exit(1);
  }

  let totalErrors = 0;
  let totalRules = 0;

  for (const file of files) {
    const content = readFileSync(file, 'utf8');
    const { errors, warnings, ruleCount } = validateAutoModContent(content, file);
    totalRules += ruleCount;

    for (const w of warnings) {
      process.stderr.write(`WARN: ${w}\n`);
    }
    for (const e of errors) {
      process.stderr.write(`ERROR: ${e}\n`);
      totalErrors += 1;
    }

    if (errors.length === 0) {
      process.stdout.write(`PASS: ${file} (${ruleCount} rules)\n`);
    }
  }

  if (totalErrors > 0) {
    process.stderr.write(`\nValidation failed with ${totalErrors} error(s).\n`);
    process.exit(1);
  }

  process.stdout.write(`\nAll ${files.length} file(s) valid (${totalRules} total rules).\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
