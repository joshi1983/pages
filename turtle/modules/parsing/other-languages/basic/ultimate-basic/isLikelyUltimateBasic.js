import { matchesARegex } from
'../../../../components/code-editor/code-fixer/fixers/helpers/matchesARegex.js';

const unlikelyExpressions = [
	// indications of Logo
	/(^|[\r\n])\s*(fd|forward)[ \t]+[:\d]/i,
	/(^|[\r\n])\s*for[ \t]*\[/i,
	/(^|[\r\n])\s*repeat\s*\d+\s*\[/i,
	/(^|[\r\n])\s*to[ \t]+[a-z_][a-z_\d]*[ \t]+:[a-z_]/i,

	// indicators of other Basic dialects
	/(^|[\r\n])\s*next[ \t]+[a-z]/i,
	/(^|[\r\n])\s*REM[ \t]/i,
	/(^|[\r\n])\s*(fun|function)[ \t]+[a-z_]+[ \t]*\(/i,
];

const likelyExpressions = [
	/(^|[\r\n])\s*color[ \t]+(bg|border|pen|text)[ \t]+\d+\s*([\r\n]|$)/i,
	/(^|[\r\n])\s*gcls[ \t]*([\r\n]|$)/i,
	/(^|[\r\n])\s*var[ \t]+[a-z_]+[ \t]*:[ \t]*(byte|word)[ \t=]/i,
	/(^|[\r\n])\s*dim[ \t]+[a-z_]+(\(\d+\))?([ \t]*,[ \t]*[a-z_]+)[ \t]+as[ \t]+(byte|word)[ \t]*([\r\n]|$)/,
];

export function isLikelyUltimateBasic(code) {
	if (matchesARegex(unlikelyExpressions, code))
		return false;
	if (matchesARegex(likelyExpressions, code))
		return true;
	return false;
};