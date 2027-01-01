import { AngleUnit } from './types';

export type DiagnosticCode =
  | 'UNMATCHED_OPEN_PAREN'
  | 'UNMATCHED_CLOSE_PAREN'
  | 'EMPTY_PARENS'
  | 'TRAILING_OPERATOR'
  | 'LEADING_OPERATOR'
  | 'DUPLICATE_OPERATOR'
  | 'INVALID_DECIMAL'
  | 'INVALID_EXPONENT'
  | 'UNKNOWN_FUNCTION'
  | 'UNKNOWN_SYMBOL'
  | 'UNSUPPORTED_CHAR'
  | 'MISSING_OPERAND'
  | 'DIVISION_BY_ZERO'
  | 'SQRT_NEGATIVE'
  | 'LOG_DOMAIN'
  | 'INV_TRIG_DOMAIN'
  | 'TAN_ASYMPTOTE'
  | 'FACTORIAL_NEGATIVE'
  | 'FACTORIAL_DECIMAL'
  | 'OVERFLOW'
  | 'SYNTAX_ERROR';

export interface ExpressionDiagnostic {
  code: DiagnosticCode;
  title: string;
  titleTa: string;
  reason: string;
  reasonTa: string;
  suggestion: string;
  suggestionTa: string;
  /** Optional one-click corrected expression */
  suggestedExpression?: string;
  fixLabel?: string;
  fixLabelTa?: string;
  /** 0-based index in the user-entered expression where the issue appears */
  position?: number;
}

const KNOWN_FUNCTIONS = [
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'sinh',
  'cosh',
  'tanh',
  'sqrt',
  'cbrt',
  'abs',
  'ln',
  'log',
  'log2',
  'exp',
  'floor',
  'ceil',
  'round',
  'fact',
  'pow',
];

const KNOWN_CONSTANTS = ['pi', 'e', 'phi', 'c', 'g'];

function normalizeForScan(raw: string): string {
  return raw
    .replace(/\u00d7/g, '*')
    .replace(/\u00f7/g, '/')
    .replace(/\u2212/g, '-')
    .replace(/\u2013/g, '-');
}

function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    Array<number>(b.length + 1).fill(0),
  );
  for (let i = 0; i <= a.length; i += 1) dp[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[a.length][b.length];
}

function closestMatch(word: string, candidates: string[]): string | null {
  const lower = word.toLowerCase();
  if (lower === 'sqt' || lower === 'sqr' || lower === 'srt') return 'sqrt';
  if (lower === 'lgn' || lower === 'lg') return 'log';
  if (lower === 'arcsin' || lower === 'sin-1') return 'asin';
  if (lower === 'arccos' || lower === 'cos-1') return 'acos';
  if (lower === 'arctan' || lower === 'tan-1') return 'atan';
  if (lower === 'factorial') return 'fact';

  let best: string | null = null;
  let bestDist = Infinity;
  for (const c of candidates) {
    const d = levenshtein(lower, c);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  const maxAllowed = lower.length <= 3 ? 1 : 2;
  return best && bestDist <= maxAllowed ? best : null;
}

function replaceAtRange(src: string, start: number, end: number, replacement: string): string {
  return `${src.slice(0, start)}${replacement}${src.slice(end)}`;
}

/**
 * Checks structural syntax issues before or alongside evaluation so users get
 * clear error titles, human reasons, and actionable one-click corrections.
 */
export function diagnoseExpressionStructure(
  raw: string,
  allowedVariables: string[] = [],
): ExpressionDiagnostic | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const scan = normalizeForScan(trimmed);
  const varsSet = new Set(allowedVariables.map((v) => v.toLowerCase()));

  // 1. Unsupported characters (e.g. @, #, $, ?, ;, &)
  for (let i = 0; i < scan.length; i += 1) {
    const ch = scan[i];
    if (
      /[0-9a-zA-Z_.,+\-*/^%!()\sπφ√∛]/.test(ch)
    ) {
      continue;
    }
    const fixed = replaceAtRange(trimmed, i, i + 1, '');
    return {
      code: 'UNSUPPORTED_CHAR',
      title: `Unsupported symbol "${ch}"`,
      titleTa: `ஆதரிக்கப்படாத குறியீடு "${ch}"`,
      reason: `The character "${ch}" at position ${i + 1} is not a valid math operator, digit, or function.`,
      reasonTa: `இடம் ${i + 1}-இல் உள்ள "${ch}" என்பது சரியான கணிதக் குறியீடு அல்ல.`,
      suggestion: `Remove "${ch}" or replace it with +, −, ×, ÷, or ^.`,
      suggestionTa: `"${ch}" ஐ நீக்கவும் அல்லது +, −, ×, ÷, ^ என மாற்றவும்.`,
      suggestedExpression: fixed.trim() ? fixed : undefined,
      fixLabel: `Remove "${ch}"`,
      fixLabelTa: `"${ch}" நீக்கு`,
      position: i,
    };
  }

  // 2. Multiple decimals in a single number (e.g. 3.14.2)
  const badDecMatch = /\d*\.\d*\.[\d.]*/.exec(scan);
  if (badDecMatch && badDecMatch.index !== undefined) {
    const tok = badDecMatch[0];
    const firstDot = tok.indexOf('.');
    const cleaned = `${tok.slice(0, firstDot + 1)}${tok.slice(firstDot + 1).replace(/\./g, '')}`;
    const fixed = replaceAtRange(trimmed, badDecMatch.index, badDecMatch.index + tok.length, cleaned);
    return {
      code: 'INVALID_DECIMAL',
      title: `Invalid decimal "${tok}"`,
      titleTa: `தவறான தசம எண் "${tok}"`,
      reason: 'A single number can only contain one decimal point.',
      reasonTa: 'ஒரு எண்ணில் ஒரு தசமப் புள்ளி மட்டுமே இருக்க முடியும்.',
      suggestion: `Remove the extra decimal point so it reads "${cleaned}".`,
      suggestionTa: `கூடுதல் புள்ளியை நீக்கி "${cleaned}" என மாற்றவும்.`,
      suggestedExpression: fixed,
      fixLabel: `Use ${cleaned}`,
      fixLabelTa: `${cleaned} பயன்படுத்து`,
      position: badDecMatch.index,
    };
  }

  // 3. Empty parentheses ()
  const emptyParenMatch = /\(\s*\)/.exec(scan);
  if (emptyParenMatch && emptyParenMatch.index !== undefined) {
    const before = scan.slice(0, emptyParenMatch.index).trimEnd();
    const fnMatch = /([a-zA-Z_√∛]+)$/.exec(before);
    const fnName = fnMatch ? fnMatch[1] : null;
    const isFn = Boolean(fnName);
    const fixed = isFn
      ? undefined
      : replaceAtRange(trimmed, emptyParenMatch.index, emptyParenMatch.index + emptyParenMatch[0].length, '');
    return {
      code: 'EMPTY_PARENS',
      title: isFn ? `Missing input for ${fnName}()` : 'Empty parentheses "()"',
      titleTa: isFn ? `${fnName}() உள்ளீடு இல்லை` : 'வெற்று அடைப்புக்குறி "()"',
      reason: isFn
        ? `The function "${fnName}" requires a number or expression inside its parentheses.`
        : 'There is no number or expression inside the parentheses.',
      reasonTa: isFn
        ? `"${fnName}" சார்பிற்கு அடைப்புக்குறிக்குள் ஒரு எண் அல்லது கோவை தேவை.`
        : 'அடைப்புக்குறிக்குள் எண் அல்லது கோவை இல்லை.',
      suggestion: isFn
        ? `Enter a value inside ${fnName}(...) — for example ${fnName}(1) or ${fnName}(30).`
        : 'Enter a value inside the parentheses or remove "()".',
      suggestionTa: isFn
        ? `${fnName}(...) உள்ளே ஒரு மதிப்பை உள்ளிடவும் — எ.கா. ${fnName}(1).`
        : 'உள்ளே ஒரு மதிப்பை உள்ளிடவும் அல்லது "()" ஐ நீக்கவும்.',
      suggestedExpression: fixed && fixed.trim() ? fixed : undefined,
      fixLabel: fixed && fixed.trim() ? 'Remove "()"' : undefined,
      fixLabelTa: fixed && fixed.trim() ? '"()" நீக்கு' : undefined,
      position: emptyParenMatch.index,
    };
  }

  // 4. Leading binary operator (*, /, ^, %, !)
  if (/^[\*/^%!]/.test(scan)) {
    const sym = trimmed[0];
    const withoutLeading = trimmed.slice(1).trimStart();
    const withZero = /^[\*/^]/.test(scan) ? undefined : undefined;
    void withZero;
    return {
      code: 'LEADING_OPERATOR',
      title: `Unexpected leading "${sym}"`,
      titleTa: `தொடக்கத்தில் தவறான "${sym}"`,
      reason: `The operator "${sym}" needs a number before it, so the expression cannot start with it.`,
      reasonTa: `"${sym}" குறியீட்டிற்கு முன் ஒரு எண் தேவை.`,
      suggestion: `Remove the leading "${sym}" or enter a number before it.`,
      suggestionTa: `முதல் "${sym}" ஐ நீக்கவும் அல்லது முன் ஒரு எண்ணை உள்ளிடவும்.`,
      suggestedExpression: withoutLeading || undefined,
      fixLabel: `Remove "${sym}"`,
      fixLabelTa: `"${sym}" நீக்கு`,
      position: 0,
    };
  }

  // 5. Consecutive binary operators (e.g. ++, *+, //, ^^, ^*)
  // Allow unary + or - immediately after *, /, ^, or ( (e.g. 5*-2, 2^-3).
  for (let i = 0; i < scan.length - 1; i += 1) {
    const a = scan[i];
    if (!'+-*/^'.includes(a)) continue;
    let j = i + 1;
    while (j < scan.length && /\s/.test(scan[j])) j += 1;
    if (j >= scan.length) break;
    const b = scan[j];
    if (!'+-*/^'.includes(b)) continue;

    // Valid: 5*-2, 8/-4, 2^-3, 5*+2
    if ((a === '*' || a === '/' || a === '^') && (b === '-' || b === '+')) continue;

    const dispA = trimmed[i];
    const dispB = trimmed[j];
    const keepSecond = replaceAtRange(trimmed, i, j, '');
    return {
      code: 'DUPLICATE_OPERATOR',
      title: `Duplicate operators "${dispA}${dispB}"`,
      titleTa: `தொடர்ச்சியான குறியீடுகள் "${dispA}${dispB}"`,
      reason: `Two operators ("${dispA}" and "${dispB}") appear back-to-back without a number between them.`,
      reasonTa: `"${dispA}" மற்றும் "${dispB}" ஆகியவை இடையில் எண் இல்லாமல் தொடர்ந்து உள்ளன.`,
      suggestion: `Remove one operator so it uses only "${dispB}" or place a number between them.`,
      suggestionTa: `ஒரு குறியீட்டை நீக்கி "${dispB}" மட்டும் வைக்கவும் அல்லது இடையில் எண் இடவும்.`,
      suggestedExpression: keepSecond,
      fixLabel: `Keep "${dispB}"`,
      fixLabelTa: `"${dispB}" வை`,
      position: i,
    };
  }

  // 6. Missing operand before % or ! right after an operator or '('
  const badPostfixMatch = /([+\-*/^(])\s*([%!])/.exec(scan);
  if (badPostfixMatch && badPostfixMatch.index !== undefined) {
    const opPos = badPostfixMatch.index + badPostfixMatch[0].length - 1;
    const sym = trimmed[opPos];
    const fixed = replaceAtRange(trimmed, opPos, opPos + 1, '');
    return {
      code: 'MISSING_OPERAND',
      title: `Missing number before "${sym}"`,
      titleTa: `"${sym}" முன் எண் இல்லை`,
      reason: `"${sym}" acts on the number before it, so it cannot immediately follow "${badPostfixMatch[1]}".`,
      reasonTa: `"${sym}" குறியீட்டிற்கு முன் ஒரு எண் இருக்க வேண்டும்.`,
      suggestion: `Insert a number before "${sym}" or remove "${sym}".`,
      suggestionTa: `"${sym}" முன் ஒரு எண்ணை இடவும் அல்லது "${sym}" ஐ நீக்கவும்.`,
      suggestedExpression: fixed,
      fixLabel: `Remove "${sym}"`,
      fixLabelTa: `"${sym}" நீக்கு`,
      position: opPos,
    };
  }

  // 7. Trailing incomplete binary operator (e.g. "5+", "12×", "2^")
  if (/[+\-*/^]$/.test(scan)) {
    const lastIdx = trimmed.length - 1;
    const sym = trimmed[lastIdx];
    const withoutTail = trimmed.slice(0, lastIdx).trimEnd();
    return {
      code: 'TRAILING_OPERATOR',
      title: `Incomplete expression ending with "${sym}"`,
      titleTa: `"${sym}" உடன் முடிவடையாத கோவை`,
      reason: `The operator "${sym}" is missing a number or expression on its right side.`,
      reasonTa: `"${sym}" குறியீட்டின் வலப்பக்கம் எண் அல்லது கோவை இல்லை.`,
      suggestion: `Add a number after "${sym}" or remove the trailing "${sym}".`,
      suggestionTa: `"${sym}" க்குப் பின் எண் இடவும் அல்லது கடைசி "${sym}" ஐ நீக்கவும்.`,
      suggestedExpression: withoutTail || undefined,
      fixLabel: withoutTail ? `Remove "${sym}"` : undefined,
      fixLabelTa: withoutTail ? `"${sym}" நீக்கு` : undefined,
      position: lastIdx,
    };
  }

  // 8. Parenthesis balance check
  let depth = 0;
  let firstUnmatchedClose = -1;
  const openPositions: number[] = [];
  for (let i = 0; i < scan.length; i += 1) {
    if (scan[i] === '(') {
      depth += 1;
      openPositions.push(i);
    } else if (scan[i] === ')') {
      if (depth === 0) {
        firstUnmatchedClose = i;
        break;
      }
      depth -= 1;
      openPositions.pop();
    }
  }

  if (firstUnmatchedClose !== -1) {
    const fixed = replaceAtRange(trimmed, firstUnmatchedClose, firstUnmatchedClose + 1, '');
    return {
      code: 'UNMATCHED_CLOSE_PAREN',
      title: 'Extra closing parenthesis ")"',
      titleTa: 'கூடுதல் மூடும் அடைப்புக்குறி ")"',
      reason: `There is a ")" at position ${firstUnmatchedClose + 1} with no matching opening "(".`,
      reasonTa: `இடம் ${firstUnmatchedClose + 1}-இல் உள்ள ")" குறியீட்டிற்கு இணையான "(" இல்லை.`,
      suggestion: 'Remove the extra ")" or add an opening "(" earlier in the expression.',
      suggestionTa: 'கூடுதல் ")" ஐ நீக்கவும் அல்லது முன்னதாக "(" சேர்க்கவும்.',
      suggestedExpression: fixed.trim() ? fixed : undefined,
      fixLabel: 'Remove extra ")"',
      fixLabelTa: '")" நீக்கு',
      position: firstUnmatchedClose,
    };
  }

  if (depth > 0) {
    const closing = ')'.repeat(depth);
    return {
      code: 'UNMATCHED_OPEN_PAREN',
      title: depth === 1 ? 'Missing closing parenthesis ")"' : `Missing ${depth} closing parentheses`,
      titleTa: depth === 1 ? 'மூடும் அடைப்புக்குறி ")" இல்லை' : `${depth} மூடும் அடைப்புக்குறிகள் இல்லை`,
      reason: `Found ${depth} unclosed opening "(" bracket${depth === 1 ? '' : 's'} in the expression.`,
      reasonTa: `கோவையில் ${depth} திறந்த "(" அடைப்புக்குறி${depth === 1 ? '' : 'கள்'} மூடப்படவில்லை.`,
      suggestion: `Add "${closing}" at the end to close the group.`,
      suggestionTa: `குழுவை மூட இறுதியில் "${closing}" சேர்க்கவும்.`,
      suggestedExpression: `${trimmed}${closing}`,
      fixLabel: `Add "${closing}"`,
      fixLabelTa: `"${closing}" சேர்`,
      position: openPositions[0],
    };
  }

  // 9. Unknown identifiers / misspelled functions (ignore scientific notation like 1e-5)
  const idRegex = /[a-zA-Z_][a-zA-Z0-9_]*/g;
  let match: RegExpExecArray | null;
  while ((match = idRegex.exec(scan)) !== null) {
    const word = match[0];
    const lower = word.toLowerCase();
    const start = match.index;
    const prevCh = start > 0 ? scan[start - 1] : '';
    const nextCh = scan[start + word.length] ?? '';

    // Skip scientific notation exponent like 1e+5 or 2.5E-3
    if ((lower === 'e') && /[0-9.]/.test(prevCh) && (nextCh === '+' || nextCh === '-' || /[0-9]/.test(nextCh))) {
      continue;
    }

    if (KNOWN_FUNCTIONS.includes(lower) || KNOWN_CONSTANTS.includes(lower) || varsSet.has(lower)) {
      continue;
    }

    const suggestionWord = closestMatch(lower, [...KNOWN_FUNCTIONS, ...KNOWN_CONSTANTS]);
    const isCalledAsFn = nextCh === '(';
    if (suggestionWord) {
      const fixed = replaceAtRange(trimmed, start, start + word.length, suggestionWord);
      return {
        code: isCalledAsFn ? 'UNKNOWN_FUNCTION' : 'UNKNOWN_SYMBOL',
        title: `Unknown ${isCalledAsFn ? 'function' : 'symbol'} "${word}"`,
        titleTa: `தெரியாத ${isCalledAsFn ? 'சார்பு' : 'குறியீடு'} "${word}"`,
        reason: `"${word}" is not recognized by the calculator.`,
        reasonTa: `"${word}" என்பது கணிப்பானில் அறியப்படவில்லை.`,
        suggestion: `Did you mean "${suggestionWord}"? Replace "${word}" with "${suggestionWord}".`,
        suggestionTa: `"${suggestionWord}" எனக் குறிப்பிட விரும்பினீர்களா? "${word}" ஐ "${suggestionWord}" என மாற்றவும்.`,
        suggestedExpression: fixed,
        fixLabel: `Use "${suggestionWord}"`,
        fixLabelTa: `"${suggestionWord}" பயன்படுத்து`,
        position: start,
      };
    }

    return {
      code: isCalledAsFn ? 'UNKNOWN_FUNCTION' : 'UNKNOWN_SYMBOL',
      title: `Unknown ${isCalledAsFn ? 'function' : 'symbol'} "${word}"`,
      titleTa: `தெரியாத ${isCalledAsFn ? 'சார்பு' : 'குறியீடு'} "${word}"`,
      reason: `"${word}" is not a built-in function or constant.`,
      reasonTa: `"${word}" என்பது ஆதரிக்கப்படும் சார்பு அல்லது மாறிலி அல்ல.`,
      suggestion: 'Use built-in names like sin, cos, tan, log, ln, sqrt, π, or e.',
      suggestionTa: 'sin, cos, tan, log, ln, sqrt, π, e போன்றவற்றைப் பயன்படுத்தவும்.',
      position: start,
    };
  }

  return null;
}

/**
 * Full diagnostic analyzer combining structural checks with runtime math /
 * domain errors returned by `evaluateExpression`.
 */
export function diagnoseExpression(
  raw: string,
  angleUnit: AngleUnit = 'DEG',
  evalError?: string | null,
  allowedVariables: string[] = [],
): ExpressionDiagnostic | null {
  const structural = diagnoseExpressionStructure(raw, allowedVariables);
  if (structural) return structural;

  const msg = (evalError ?? '').trim();
  if (!msg) return null;
  const lower = msg.toLowerCase();

  if (lower.includes('divide by zero')) {
    return {
      code: 'DIVISION_BY_ZERO',
      title: 'Division by zero',
      titleTa: 'பூஜ்ஜியத்தால் வகுத்தல்',
      reason: 'Dividing any number by 0 is mathematically undefined.',
      reasonTa: 'எந்த எண்ணையும் 0 ஆல் வகுப்பது கணித ரீதியாக வரையறுக்கப்படவில்லை.',
      suggestion: 'Change the divisor to a non-zero number (e.g., 0.1 or 1).',
      suggestionTa: 'வகுக்கும் எண்ணை பூஜ்ஜியமல்லாத எண்ணாக மாற்றவும்.',
    };
  }

  if (lower.includes('square root of negative')) {
    const fixed = raw.replace(/(sqrt|√)\s*\(\s*[−\-]/, '$1(');
    return {
      code: 'SQRT_NEGATIVE',
      title: 'Square root of negative number',
      titleTa: 'எதிர்மறை எண்ணின் வர்க்கமூலம்',
      reason: 'Real-number square roots are only defined for 0 and positive numbers.',
      reasonTa: 'மெய்யெண் வர்க்கமூலம் 0 மற்றும் நேர்மறை எண்களுக்கு மட்டுமே உள்ளது.',
      suggestion: 'Use a positive value inside √(...), or wrap with abs() first.',
      suggestionTa: '√(...) உள்ளே நேர்மறை எண்ணைப் பயன்படுத்தவும்.',
      suggestedExpression: fixed !== raw ? fixed : undefined,
      fixLabel: fixed !== raw ? 'Make positive' : undefined,
      fixLabelTa: fixed !== raw ? 'நேர்மறையாக்கு' : undefined,
    };
  }

  if (lower.includes('logarithm requires positive')) {
    const fixed = raw.replace(/\b(log2|log|ln)\s*\(\s*[−\-]/i, '$1(');
    return {
      code: 'LOG_DOMAIN',
      title: 'Logarithm domain error',
      titleTa: 'மடக்கை எல்லைப் பிழை',
      reason: 'log() and ln() are only defined for strictly positive numbers (> 0).',
      reasonTa: 'log() மற்றும் ln() ஆகியவை பூஜ்ஜியத்தை விடப் பெரிய எண்களுக்கு (> 0) மட்டுமே செல்லும்.',
      suggestion: 'Enter a number greater than 0 inside the logarithm.',
      suggestionTa: 'மடக்கைக்குள் 0 ஐ விடப் பெரிய எண்ணை உள்ளிடவும்.',
      suggestedExpression: fixed !== raw ? fixed : undefined,
      fixLabel: fixed !== raw ? 'Make positive' : undefined,
      fixLabelTa: fixed !== raw ? 'நேர்மறையாக்கு' : undefined,
    };
  }

  if (lower.includes('asin expects') || lower.includes('acos expects')) {
    const fn = lower.includes('acos') ? 'acos' : 'asin';
    return {
      code: 'INV_TRIG_DOMAIN',
      title: `${fn}() out of range`,
      titleTa: `${fn}() வரம்புக்கு வெளியே`,
      reason: `${fn}() only accepts input values between −1 and 1.`,
      reasonTa: `${fn}() ஆனது −1 முதல் 1 வரையிலான மதிப்புகளை மட்டுமே ஏற்கும்.`,
      suggestion: `Use a value within [−1, 1] — for example ${fn}(0.5).`,
      suggestionTa: `−1 முதல் 1 வரையிலான மதிப்பைப் பயன்படுத்தவும் — எ.கா. ${fn}(0.5).`,
    };
  }

  if (lower.includes('tan asymptote')) {
    const hint = angleUnit === 'DEG' ? '90°, 270°, etc.' : angleUnit === 'GRAD' ? '100g, 300g, etc.' : 'π/2, 3π/2, etc.';
    return {
      code: 'TAN_ASYMPTOTE',
      title: 'Undefined tangent value',
      titleTa: 'வரையறுக்கப்படாத tan மதிப்பு',
      reason: `tan(x) has a vertical asymptote at ${hint} where cos(x) = 0.`,
      reasonTa: `cos(x) = 0 ஆகும் ${hint} கோணங்களில் tan(x) வரையறுக்கப்படவில்லை.`,
      suggestion: 'Choose a slightly different angle or check the DEG/RAD unit.',
      suggestionTa: 'வேறு கோணத்தை உள்ளிடவும் அல்லது DEG/RAD அலகைச் சரிபார்க்கவும்.',
    };
  }

  if (lower.includes('factorial requires a non-negative')) {
    return {
      code: 'FACTORIAL_NEGATIVE',
      title: 'Factorial of negative number',
      titleTa: 'எதிர்மறை எண்ணின் காரணி',
      reason: 'Factorial (n!) is only defined for non-negative integers (0, 1, 2, …).',
      reasonTa: 'காரணி (n!) பூஜ்ஜியமும் நேர்மறை முழு எண்களுக்கும் மட்டுமே உள்ளது.',
      suggestion: 'Use a non-negative whole number before "!".',
      suggestionTa: '"!" முன் பூஜ்ஜியம் அல்லது நேர்மறை முழு எண்ணை உள்ளிடவும்.',
    };
  }

  if (lower.includes('factorial requires an integer')) {
    return {
      code: 'FACTORIAL_DECIMAL',
      title: 'Factorial requires a whole number',
      titleTa: 'காரணிக்கு முழு எண் தேவை',
      reason: 'Standard factorial (n!) only works on integers, not decimals.',
      reasonTa: 'காரணி (n!) தசம எண்களில் அல்லாது முழு எண்களில் மட்டுமே செயல்படும்.',
      suggestion: 'Round the value to the nearest whole number before "!".',
      suggestionTa: '"!" முன் மதிப்பை முழு எண்ணாக மாற்றவும்.',
    };
  }

  if (lower.includes('overflow') || lower.includes('result is undefined')) {
    return {
      code: 'OVERFLOW',
      title: 'Result too large or undefined',
      titleTa: 'முடிவு மிகவும் பெரியது',
      reason: 'The calculation exceeded the maximum representable number range.',
      reasonTa: 'கணக்கீட்டு முடிவு அதிகபட்ச எண் வரம்பை மீறிவிட்டது.',
      suggestion: 'Use smaller exponents, operands, or factorial inputs (≤ 170!).',
      suggestionTa: 'சிறிய அடுக்குகள் அல்லது எண்களைப் பயன்படுத்தவும் (≤ 170!).',
    };
  }

  if (lower.includes('invalid exponent')) {
    return {
      code: 'INVALID_EXPONENT',
      title: 'Incomplete scientific exponent',
      titleTa: 'முழுமையற்ற அறிவியல் அடுக்கு',
      reason: 'Scientific notation (e.g., 1e5 or 2E-3) requires digits after "e".',
      reasonTa: 'அறிவியல் குறியீட்டில் (எ.கா. 1e5) "e" க்குப் பின் எண்கள் தேவை.',
      suggestion: 'Add exponent digits after "e", or remove the trailing "e".',
      suggestionTa: '"e" க்குப் பின் எண்களைச் சேர்க்கவும் அல்லது "e" ஐ நீக்கவும்.',
    };
  }

  return {
    code: 'SYNTAX_ERROR',
    title: 'Expression syntax error',
    titleTa: 'கோவை தொடரியல் பிழை',
    reason: msg,
    reasonTa: msg,
    suggestion: 'Check operators, parentheses, and numbers, then try again.',
    suggestionTa: 'குறியீடுகள், அடைப்புக்குறிகள் மற்றும் எண்களைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
  };
}
