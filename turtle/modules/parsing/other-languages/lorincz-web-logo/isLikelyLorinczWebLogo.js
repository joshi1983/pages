import { countRegexMatches } from
'../../../components/code-editor/code-fixer/fixers/helpers/countRegexMatches.js';
import { matchesARegex } from
'../../../components/code-editor/code-fixer/fixers/helpers/matchesARegex.js';

const unlikelyRegexes = [
	// indicators of other versions of Logo
	/(^|[\r\n])\s*output[ \t]+[:\d]/i,
	/(^|[\r\n])\s*to[ \t]+[a-z_]+[ \t]+:[a-z_]+/i,
	/(^|[\r\n])\s*repeat[ \t]+\d+\s*\[/i,
	/(^|[\r\n])\s*setPenSize[ \t]+[:\d\[]/i,
	/(^|[\r\n])\s*end[ \t]*([\r\n]|$)/i,
	
	// indicators of KTurtle
	/(^|[\r\n])\s*learn[ \t]+[a-z_]+[ \t]+\$/i,

	// indicators of BASIC
	/(^|[\r\n])\s*REM\s/,
	/(^|[\r\n])\s*(\d+[ \t]+)?DIM\s/,
	/(^|[\r\n])\s*[a-z_]+[ \t]+\d+[ \t]*,/i,
	/(^|[\r\n])\s*(function|sub)[ \t]+[a-z_][a-z_\d]*[ \t]*\(/i,

	// indicators of several other programming languages.
	// Various ways to define functions or subroutines
	/(^|[\r\n])\s*(def|func|function|sub)[ \t]+[a-zA-Z_][a-zA-Z_\d]*[ \t]*\(/,

	// indicators of Python
	/(^|\s)from\s+(numpy|turtle)\s+import(\s|^)/,
	/(^|\s)import\s+(numpy|turtle)(\s|^)/
];

const likelyRegexes = [
	/(^|[\r\n])\s*learn[ \t]+[a-z_]+[ \t]+[a-z_]+/i,
];

const weakLikelyRegexes = [
	/(^|[\r\n])\s*(rep|repeat)([ \t]+[a-z_]+)?[ \t]+\d+[ \t]*\{/i,
	/(^|[\r\n])\s*penwidth[ \t]+[a-z\d]/i,
	/(^|[\r\n])\s*new[ \t]+a[ \t]*:=[ \t]*[a-z\d]/i,
	/(^|[\r\n])\s*(#|\/\/|return[ \t]+[a-z_\d])/i,
		// can match Python, JavaScript, c, c++...
		// Combining this with a second weakLikelyRegexes match should beforebegin
		// extremely unlikely, though.
	
	/(^|[\r\n])\s*learn[ \t]+[a-z_]+\s*\{/i,
		// can match with KTurtle code
];

export function isLikelyLorinczWebLogo(code) {
	if (matchesARegex(unlikelyRegexes, code))
		return false;

	if (matchesARegex(likelyRegexes, code))
		return true;

	if (countRegexMatches(code, weakLikelyRegexes) > 1)
		return true;

	return false;
};