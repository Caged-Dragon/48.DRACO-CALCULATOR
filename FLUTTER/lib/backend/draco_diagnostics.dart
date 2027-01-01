import 'dart:math' as math;
import 'draco_models.dart';

const List<String> _kFunctions = [
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
  'sinh', 'cosh', 'tanh', 'sqrt', 'cbrt', 'abs',
  'ln', 'log', 'log2', 'exp', 'floor', 'ceil', 'round', 'fact', 'pow',
];

const List<String> _kConstants = ['pi', 'e', 'phi', 'c', 'g'];

String _normalizeScan(String raw) => raw
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
    .replaceAll('–', '-');

int _damerauLevenshtein(String a, String b) {
  final dp = List.generate(
    a.length + 1,
    (_) => List<int>.filled(b.length + 1, 0),
  );
  for (var i = 0; i <= a.length; i++) {
    dp[i][0] = i;
  }
  for (var j = 0; j <= b.length; j++) {
    dp[0][j] = j;
  }
  for (var i = 1; i <= a.length; i++) {
    for (var j = 1; j <= b.length; j++) {
      final cost = a[i - 1] == b[j - 1] ? 0 : 1;
      var best = math.min(
        math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1),
        dp[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] == b[j - 2] && a[i - 2] == b[j - 1]) {
        best = math.min(best, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = best;
    }
  }
  return dp[a.length][b.length];
}

String? _closestMatch(String word, List<String> candidates) {
  final lower = word.toLowerCase();
  if (lower == 'sqt' || lower == 'sqr' || lower == 'srt') return 'sqrt';
  if (lower == 'lgn' || lower == 'lg') return 'log';
  if (lower == 'arcsin') return 'asin';
  if (lower == 'arccos') return 'acos';
  if (lower == 'arctan') return 'atan';
  if (lower == 'factorial') return 'fact';

  String? best;
  var bestDist = 999;
  for (final c in candidates) {
    final d = _damerauLevenshtein(lower, c);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  final maxAllowed = lower.length <= 3 ? 1 : 2;
  return (best != null && bestDist <= maxAllowed) ? best : null;
}

String _replaceRange(String src, int start, int end, String replacement) =>
    '${src.substring(0, start)}$replacement${src.substring(end)}';

ExpressionDiagnostic? diagnoseExpressionStructure(
  String raw, {
  List<String> allowedVariables = const [],
}) {
  final trimmed = raw.trim();
  if (trimmed.isEmpty) return null;
  final scan = _normalizeScan(trimmed);
  final allowedVars = allowedVariables.map((e) => e.toLowerCase()).toSet();

  // 1. Unsupported characters
  final validCharRe = RegExp(r'[0-9a-zA-Z_.,+\-*/^%!()\sπφ√∛]');
  for (var i = 0; i < scan.length; i++) {
    final ch = scan[i];
    if (!validCharRe.hasMatch(ch)) {
      final fixed = _replaceRange(trimmed, i, i + 1, '').trim();
      return ExpressionDiagnostic(
        code: DiagnosticCode.unsupportedChar,
        title: 'Unsupported symbol "$ch"',
        titleTa: 'ஆதரிக்கப்படாத குறியீடு "$ch"',
        reason: 'The character "$ch" at position ${i + 1} is not a valid math symbol.',
        reasonTa: 'இடம் ${i + 1}-இல் உள்ள "$ch" சரியான கணிதக் குறியீடு அல்ல.',
        suggestion: 'Remove "$ch" or replace it with +, −, ×, ÷, or ^.',
        suggestionTa: '"$ch" ஐ நீக்கவும் அல்லது +, −, ×, ÷, ^ என மாற்றவும்.',
        suggestedExpression: fixed.isNotEmpty ? fixed : null,
        fixLabel: 'Remove "$ch"',
        fixLabelTa: '"$ch" நீக்கு',
        position: i,
      );
    }
  }

  // 2. Multiple decimals in one number
  final badDec = RegExp(r'\d*\.\d*\.[\d.]*').firstMatch(scan);
  if (badDec != null) {
    final tok = badDec.group(0)!;
    final firstDot = tok.indexOf('.');
    final cleaned = tok.substring(0, firstDot + 1) +
        tok.substring(firstDot + 1).replaceAll('.', '');
    return ExpressionDiagnostic(
      code: DiagnosticCode.invalidDecimal,
      title: 'Invalid decimal "$tok"',
      titleTa: 'தவறான தசம எண் "$tok"',
      reason: 'A single number can only contain one decimal point.',
      reasonTa: 'ஒரு எண்ணில் ஒரு தசமப் புள்ளி மட்டுமே இருக்க முடியும்.',
      suggestion: 'Remove the extra decimal point so it reads "$cleaned".',
      suggestionTa: 'கூடுதல் புள்ளியை நீக்கி "$cleaned" என மாற்றவும்.',
      suggestedExpression: _replaceRange(trimmed, badDec.start, badDec.end, cleaned),
      fixLabel: 'Use $cleaned',
      fixLabelTa: '$cleaned பயன்படுத்து',
      position: badDec.start,
    );
  }

  // 3. Empty parentheses ()
  final emptyP = RegExp(r'\(\s*\)').firstMatch(scan);
  if (emptyP != null) {
    final before = scan.substring(0, emptyP.start).trimRight();
    final fn = RegExp(r'([a-zA-Z_√∛]+)$').firstMatch(before)?.group(1);
    final fixed = fn == null
        ? _replaceRange(trimmed, emptyP.start, emptyP.end, '').trim()
        : null;
    return ExpressionDiagnostic(
      code: DiagnosticCode.emptyParens,
      title: fn != null ? 'Missing input for $fn()' : 'Empty parentheses "()"',
      titleTa: fn != null ? '$fn() உள்ளீடு இல்லை' : 'வெற்று அடைப்புக்குறி "()"',
      reason: fn != null
          ? 'The function "$fn" requires a value inside its parentheses.'
          : 'There is no value inside the parentheses.',
      reasonTa: fn != null
          ? '"$fn" சார்பிற்கு அடைப்புக்குறிக்குள் ஒரு எண் தேவை.'
          : 'அடைப்புக்குறிக்குள் எண் அல்லது கோவை இல்லை.',
      suggestion: fn != null
          ? 'Enter a value inside $fn(...) — e.g. $fn(1).'
          : 'Enter a value inside or remove "()".',
      suggestionTa: fn != null
          ? '$fn(...) உள்ளே ஒரு மதிப்பை உள்ளிடவும்.'
          : 'உள்ளே மதிப்பை உள்ளிடவும் அல்லது "()" நீக்கவும்.',
      suggestedExpression: (fixed != null && fixed.isNotEmpty) ? fixed : null,
      fixLabel: (fixed != null && fixed.isNotEmpty) ? 'Remove "()"' : null,
      fixLabelTa: (fixed != null && fixed.isNotEmpty) ? '"()" நீக்கு' : null,
      position: emptyP.start,
    );
  }

  // 4. Leading binary operator
  if (RegExp(r'^[*/^%!]').hasMatch(scan)) {
    final sym = trimmed[0];
    final fixed = trimmed.substring(1).trimLeft();
    return ExpressionDiagnostic(
      code: DiagnosticCode.leadingOperator,
      title: 'Unexpected leading "$sym"',
      titleTa: 'தொடக்கத்தில் தவறான "$sym"',
      reason: 'The operator "$sym" requires a number before it.',
      reasonTa: '"$sym" குறியீட்டிற்கு முன் ஒரு எண் தேவை.',
      suggestion: 'Remove "$sym" or enter a number before it.',
      suggestionTa: 'முதல் "$sym" ஐ நீக்கவும் அல்லது முன் எண் இடவும்.',
      suggestedExpression: fixed.isNotEmpty ? fixed : null,
      fixLabel: 'Remove "$sym"',
      fixLabelTa: '"$sym" நீக்கு',
      position: 0,
    );
  }

  // 5. Duplicate back-to-back binary operators (allows 5*-2, 2^-3, 8/-4)
  for (var i = 0; i < scan.length - 1; i++) {
    final a = scan[i];
    if (!'+-*/^'.contains(a)) continue;
    var j = i + 1;
    while (j < scan.length && scan[j].trim().isEmpty) {
      j++;
    }
    if (j >= scan.length) break;
    final b = scan[j];
    if (!'+-*/^'.contains(b)) continue;
    if ((a == '*' || a == '/' || a == '^') && (b == '-' || b == '+')) continue;

    final dispA = trimmed[i];
    final dispB = trimmed[j];
    return ExpressionDiagnostic(
      code: DiagnosticCode.duplicateOperator,
      title: 'Duplicate operators "$dispA$dispB"',
      titleTa: 'தொடர்ச்சியான குறியீடுகள் "$dispA$dispB"',
      reason: 'Two operators appear back-to-back without a number between them.',
      reasonTa: 'இடையில் எண் இல்லாமல் இரண்டு குறியீடுகள் தொடர்ந்து உள்ளன.',
      suggestion: 'Keep only "$dispB" or insert a number between them.',
      suggestionTa: '"$dispB" மட்டும் வைக்கவும் அல்லது இடையில் எண் இடவும்.',
      suggestedExpression: _replaceRange(trimmed, i, j, ''),
      fixLabel: 'Keep "$dispB"',
      fixLabelTa: '"$dispB" வை',
      position: i,
    );
  }

  // 6. Missing operand before % or !
  final badPost = RegExp(r'([+\-*/^(])\s*([%!])').firstMatch(scan);
  if (badPost != null) {
    final opPos = badPost.start + badPost.group(0)!.length - 1;
    final sym = trimmed[opPos];
    return ExpressionDiagnostic(
      code: DiagnosticCode.missingOperand,
      title: 'Missing number before "$sym"',
      titleTa: '"$sym" முன் எண் இல்லை',
      reason: '"$sym" needs a number directly before it.',
      reasonTa: '"$sym" குறியீட்டிற்கு முன் ஒரு எண் இருக்க வேண்டும்.',
      suggestion: 'Insert a number before "$sym" or remove "$sym".',
      suggestionTa: '"$sym" முன் எண் இடவும் அல்லது நீக்கவும்.',
      suggestedExpression: _replaceRange(trimmed, opPos, opPos + 1, ''),
      fixLabel: 'Remove "$sym"',
      fixLabelTa: '"$sym" நீக்கு',
      position: opPos,
    );
  }

  // 7. Trailing operator
  if (RegExp(r'[+\-*/^]$').hasMatch(scan)) {
    final lastIdx = trimmed.length - 1;
    final sym = trimmed[lastIdx];
    final fixed = trimmed.substring(0, lastIdx).trimRight();
    return ExpressionDiagnostic(
      code: DiagnosticCode.trailingOperator,
      title: 'Incomplete expression ending with "$sym"',
      titleTa: '"$sym" உடன் முடிவடையாத கோவை',
      reason: 'The operator "$sym" is missing a number on its right side.',
      reasonTa: '"$sym" குறியீட்டின் வலப்பக்கம் எண் இல்லை.',
      suggestion: 'Add a number after "$sym" or remove the trailing "$sym".',
      suggestionTa: '"$sym" க்குப் பின் எண் இடவும் அல்லது கடைசி "$sym" நீக்கவும்.',
      suggestedExpression: fixed.isNotEmpty ? fixed : null,
      fixLabel: fixed.isNotEmpty ? 'Remove "$sym"' : null,
      fixLabelTa: fixed.isNotEmpty ? '"$sym" நீக்கு' : null,
      position: lastIdx,
    );
  }

  // 8. Parenthesis balance
  var depth = 0;
  var firstExtraClose = -1;
  final openStack = <int>[];
  for (var i = 0; i < scan.length; i++) {
    if (scan[i] == '(') {
      depth++;
      openStack.add(i);
    } else if (scan[i] == ')') {
      if (depth == 0) {
        firstExtraClose = i;
        break;
      }
      depth--;
      openStack.removeLast();
    }
  }
  if (firstExtraClose != -1) {
    final fixed = _replaceRange(trimmed, firstExtraClose, firstExtraClose + 1, '').trim();
    return ExpressionDiagnostic(
      code: DiagnosticCode.unmatchedCloseParen,
      title: 'Extra closing parenthesis ")"',
      titleTa: 'கூடுதல் மூடும் அடைப்புக்குறி ")"',
      reason: 'There is a ")" at position ${firstExtraClose + 1} with no matching "(".',
      reasonTa: 'இடம் ${firstExtraClose + 1}-இல் உள்ள ")" க்கு இணையான "(" இல்லை.',
      suggestion: 'Remove the extra ")" or add an opening "(".',
      suggestionTa: 'கூடுதல் ")" ஐ நீக்கவும் அல்லது "(" சேர்க்கவும்.',
      suggestedExpression: fixed.isNotEmpty ? fixed : null,
      fixLabel: 'Remove extra ")"',
      fixLabelTa: '")" நீக்கு',
      position: firstExtraClose,
    );
  }
  if (depth > 0) {
    final closing = ')' * depth;
    return ExpressionDiagnostic(
      code: DiagnosticCode.unmatchedOpenParen,
      title: depth == 1
          ? 'Missing closing parenthesis ")"'
          : 'Missing $depth closing parentheses',
      titleTa: depth == 1
          ? 'மூடும் அடைப்புக்குறி ")" இல்லை'
          : '$depth மூடும் அடைப்புக்குறிகள் இல்லை',
      reason: 'Found $depth unclosed opening "(" bracket${depth == 1 ? '' : 's'}.',
      reasonTa: 'கோவையில் $depth திறந்த "(" அடைப்புக்குறிகள் மூடப்படவில்லை.',
      suggestion: 'Add "$closing" at the end to close the group.',
      suggestionTa: 'குழுவை மூட இறுதியில் "$closing" சேர்க்கவும்.',
      suggestedExpression: '$trimmed$closing',
      fixLabel: 'Add "$closing"',
      fixLabelTa: '"$closing" சேர்',
      position: openStack.first,
    );
  }

  // 9. Unknown identifiers / misspelled functions
  final idRe = RegExp(r'[a-zA-Z_][a-zA-Z0-9_]*');
  for (final m in idRe.allMatches(scan)) {
    final word = m.group(0)!;
    final lower = word.toLowerCase();
    final start = m.start;
    final prevCh = start > 0 ? scan[start - 1] : '';
    final nextCh = (start + word.length < scan.length) ? scan[start + word.length] : '';
    if (lower == 'e' &&
        RegExp(r'[0-9.]').hasMatch(prevCh) &&
        (nextCh == '+' || nextCh == '-' || RegExp(r'[0-9]').hasMatch(nextCh))) {
      continue;
    }
    if (_kFunctions.contains(lower) || _kConstants.contains(lower) || allowedVars.contains(lower)) {
      continue;
    }
    final isFn = nextCh == '(';
    final matchWord = _closestMatch(lower, [..._kFunctions, ..._kConstants]);
    if (matchWord != null) {
      return ExpressionDiagnostic(
        code: isFn ? DiagnosticCode.unknownFunction : DiagnosticCode.unknownSymbol,
        title: 'Unknown ${isFn ? 'function' : 'symbol'} "$word"',
        titleTa: 'தெரியாத ${isFn ? 'சார்பு' : 'குறியீடு'} "$word"',
        reason: '"$word" is not recognized by the calculator.',
        reasonTa: '"$word" கணிப்பானில் அறியப்படவில்லை.',
        suggestion: 'Did you mean "$matchWord"? Replace "$word" with "$matchWord".',
        suggestionTa: '"$matchWord" எனக் குறிப்பிட விரும்பினீர்களா?',
        suggestedExpression: _replaceRange(trimmed, start, start + word.length, matchWord),
        fixLabel: 'Use "$matchWord"',
        fixLabelTa: '"$matchWord" பயன்படுத்து',
        position: start,
      );
    }
    return ExpressionDiagnostic(
      code: isFn ? DiagnosticCode.unknownFunction : DiagnosticCode.unknownSymbol,
      title: 'Unknown ${isFn ? 'function' : 'symbol'} "$word"',
      titleTa: 'தெரியாத ${isFn ? 'சார்பு' : 'குறியீடு'} "$word"',
      reason: '"$word" is not a built-in function or constant.',
      reasonTa: '"$word" ஆதரிக்கப்படும் சார்பு அல்லது மாறிலி அல்ல.',
      suggestion: 'Use built-in names like sin, cos, tan, log, ln, sqrt, π, or e.',
      suggestionTa: 'sin, cos, tan, log, ln, sqrt, π, e போன்றவற்றைப் பயன்படுத்தவும்.',
      position: start,
    );
  }

  return null;
}

ExpressionDiagnostic? diagnoseExpression(
  String raw, {
  AngleUnit angleUnit = AngleUnit.deg,
  String? evalError,
  List<String> allowedVariables = const [],
}) {
  final structural = diagnoseExpressionStructure(raw, allowedVariables: allowedVariables);
  if (structural != null) return structural;

  final msg = (evalError ?? '').trim();
  if (msg.isEmpty) return null;
  final lower = msg.toLowerCase();

  if (lower.contains('divide by zero')) {
    return const ExpressionDiagnostic(
      code: DiagnosticCode.divisionByZero,
      title: 'Division by zero',
      titleTa: 'பூஜ்ஜியத்தால் வகுத்தல்',
      reason: 'Dividing any number by 0 is mathematically undefined.',
      reasonTa: 'எந்த எண்ணையும் 0 ஆல் வகுப்பது வரையறுக்கப்படவில்லை.',
      suggestion: 'Change the divisor to a non-zero number.',
      suggestionTa: 'வகுக்கும் எண்ணை பூஜ்ஜியமல்லாத எண்ணாக மாற்றவும்.',
    );
  }
  if (lower.contains('square root of negative')) {
    final fixed = raw.replaceFirstMapped(
      RegExp(r'(sqrt|√)\s*\(\s*[−\-]'),
      (m) => '${m.group(1)}(',
    );
    return ExpressionDiagnostic(
      code: DiagnosticCode.sqrtNegative,
      title: 'Square root of negative number',
      titleTa: 'எதிர்மறை எண்ணின் வர்க்கமூலம்',
      reason: 'Real square roots are only defined for 0 and positive numbers.',
      reasonTa: 'மெய்யெண் வர்க்கமூலம் 0 மற்றும் நேர்மறை எண்களுக்கு மட்டுமே உள்ளது.',
      suggestion: 'Use a positive value inside √(...).',
      suggestionTa: '√(...) உள்ளே நேர்மறை எண்ணைப் பயன்படுத்தவும்.',
      suggestedExpression: fixed != raw ? fixed : null,
      fixLabel: fixed != raw ? 'Make positive' : null,
      fixLabelTa: fixed != raw ? 'நேர்மறையாக்கு' : null,
    );
  }
  if (lower.contains('logarithm requires positive')) {
    final fixed = raw.replaceFirstMapped(
      RegExp(r'\b(log2|log|ln)\s*\(\s*[−\-]', caseSensitive: false),
      (m) => '${m.group(1)}(',
    );
    return ExpressionDiagnostic(
      code: DiagnosticCode.logDomain,
      title: 'Logarithm domain error',
      titleTa: 'மடக்கை எல்லைப் பிழை',
      reason: 'log() and ln() require strictly positive numbers (> 0).',
      reasonTa: 'log() மற்றும் ln() ஆகியவை பூஜ்ஜியத்தை விடப் பெரிய எண்களுக்கு மட்டுமே.',
      suggestion: 'Enter a number greater than 0.',
      suggestionTa: '0 ஐ விடப் பெரிய எண்ணை உள்ளிடவும்.',
      suggestedExpression: fixed != raw ? fixed : null,
      fixLabel: fixed != raw ? 'Make positive' : null,
      fixLabelTa: fixed != raw ? 'நேர்மறையாக்கு' : null,
    );
  }
  if (lower.contains('asin expects') || lower.contains('acos expects')) {
    final fn = lower.contains('acos') ? 'acos' : 'asin';
    return ExpressionDiagnostic(
      code: DiagnosticCode.invTrigDomain,
      title: '$fn() out of range',
      titleTa: '$fn() வரம்புக்கு வெளியே',
      reason: '$fn() only accepts values between −1 and 1.',
      reasonTa: '$fn() ஆனது −1 முதல் 1 வரையிலான மதிப்புகளை மட்டுமே ஏற்கும்.',
      suggestion: 'Use a value within [−1, 1], e.g. $fn(0.5).',
      suggestionTa: '−1 முதல் 1 வரையிலான மதிப்பைப் பயன்படுத்தவும்.',
    );
  }
  if (lower.contains('tan asymptote')) {
    final hint = angleUnit == AngleUnit.deg
        ? '90°, 270°'
        : angleUnit == AngleUnit.grad
            ? '100g, 300g'
            : 'π/2, 3π/2';
    return ExpressionDiagnostic(
      code: DiagnosticCode.tanAsymptote,
      title: 'Undefined tangent value',
      titleTa: 'வரையறுக்கப்படாத tan மதிப்பு',
      reason: 'tan(x) has an asymptote at $hint where cos(x) = 0.',
      reasonTa: 'cos(x) = 0 ஆகும் $hint கோணங்களில் tan(x) வரையறுக்கப்படவில்லை.',
      suggestion: 'Choose a slightly different angle or check DEG/RAD.',
      suggestionTa: 'வேறு கோணத்தை உள்ளிடவும் அல்லது DEG/RAD சரிபார்க்கவும்.',
    );
  }
  if (lower.contains('non-negative')) {
    return const ExpressionDiagnostic(
      code: DiagnosticCode.factorialNegative,
      title: 'Factorial of negative number',
      titleTa: 'எதிர்மறை எண்ணின் காரணி',
      reason: 'Factorial (n!) is only defined for non-negative integers.',
      reasonTa: 'காரணி (n!) நேர்மறை முழு எண்களுக்கு மட்டுமே உள்ளது.',
      suggestion: 'Use a whole number ≥ 0 before "!".',
      suggestionTa: '"!" முன் 0 அல்லது நேர்மறை முழு எண்ணை உள்ளிடவும்.',
    );
  }
  if (lower.contains('integer')) {
    return const ExpressionDiagnostic(
      code: DiagnosticCode.factorialDecimal,
      title: 'Factorial requires a whole number',
      titleTa: 'காரணிக்கு முழு எண் தேவை',
      reason: 'Factorial (n!) only works on integers, not decimals.',
      reasonTa: 'காரணி முழு எண்களில் மட்டுமே செயல்படும்.',
      suggestion: 'Round to a whole number before "!".',
      suggestionTa: '"!" முன் முழு எண்ணாக மாற்றவும்.',
    );
  }
  if (lower.contains('overflow') || lower.contains('undefined')) {
    return const ExpressionDiagnostic(
      code: DiagnosticCode.overflow,
      title: 'Result too large or undefined',
      titleTa: 'முடிவு மிகவும் பெரியது',
      reason: 'The calculation exceeded the maximum representable range.',
      reasonTa: 'கணக்கீட்டு முடிவு அதிகபட்ச எண் வரம்பை மீறிவிட்டது.',
      suggestion: 'Use smaller exponents or inputs (≤ 170!).',
      suggestionTa: 'சிறிய அடுக்குகள் அல்லது எண்களைப் பயன்படுத்தவும்.',
    );
  }
  if (lower.contains('exponent')) {
    return const ExpressionDiagnostic(
      code: DiagnosticCode.invalidExponent,
      title: 'Incomplete scientific exponent',
      titleTa: 'முழுமையற்ற அறிவியல் அடுக்கு',
      reason: 'Scientific notation requires digits after "e".',
      reasonTa: '"e" க்குப் பின் எண்கள் தேவை.',
      suggestion: 'Add exponent digits after "e" or remove "e".',
      suggestionTa: '"e" க்குப் பின் எண்களைச் சேர்க்கவும்.',
    );
  }

  return ExpressionDiagnostic(
    code: DiagnosticCode.syntaxError,
    title: 'Expression syntax error',
    titleTa: 'கோவை தொடரியல் பிழை',
    reason: msg,
    reasonTa: msg,
    suggestion: 'Check operators, parentheses, and numbers.',
    suggestionTa: 'குறியீடுகள், அடைப்புக்குறிகள் மற்றும் எண்களைச் சரிபார்க்கவும்.',
  );
}
