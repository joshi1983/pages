import { matchesARegex } from
'../../../../components/code-editor/code-fixer/fixers/helpers/matchesARegex.js';

const unlikelyExpressions = [
	/(^|[\r\n])\s*ifelse\s/i,
	/(^|[\r\n])\s*;/,
	/(^|[\r\n])\s*!/,

	/(^|[\r\n])\s*REM\s/i,
	/(^|[\r\n])\s*(fn|fun|func)[ \t]+[a-z_][a-z_\d]*\(/i,
	/(^|[\r\n])\s*endsub\s*[\r\n]/i,
	/(^|[\r\n])\s*end[ \t]+when\s*([\r\n]|$)/i,

	/(^|[\r\n])\s*(\d+[ \t]+)end[ \t]+if\s*[\r\n]/i,
		// FreeBasic uses endif instead of having a whitespace between the end and if.
];

const likelyExpressions = [
	/(^|[\r\n])\s*declare[ \t]+sub[ \t]+[a-z_][a-z_\d]*\(/i,
	/(^|[\r\n])\s*(common[ \t]+)?(shared[ \t]+)?sub[ \t]+[a-z_][a-z_\d]*\(/i,
	/(^|[\r\n])\s*end[ \t]+asm/i,
];

function hasMissingPattern(code) {
	if (/(^|[\r\n])\s*function[ \t]+[a-z_][a-z_\d]*/i.
		test(code)) {
		if (!/\send[ \t]+function[\s\(]/i.
		test(code))
			return true;
			// every function definition should end with 
			// an 'end function' in FreeBasic.
	}
	if (/(^|[\r\n])\s*sub[ \t]+[a-z_][a-z_\d]*/i.
		test(code)) {
		if (!/\send[ \t]+sub[\s\(]/i.
		test(code))
			return true;
			// every sub definition should end with 
			// an 'end sub' in FreeBasic.
	}
	if (/(^|[\r\n])\s*asm[ \t]*[\r\n]/i.
		test(code)) {
		if (!/\send[ \t]+asm[ \t]*[\r\n]/i.
		test(code))
			return true;
			// every asm block should end with 
			// an 'end asm' in FreeBasic.
	}
	return false;
}

export function isLikelyFreeBasic(code) {
	if (matchesARegex(unlikelyExpressions, code))
		return false;

	if (hasMissingPattern(code))
		return false;

	if (matchesARegex(likelyExpressions, code))
		return true;

	return false;
};