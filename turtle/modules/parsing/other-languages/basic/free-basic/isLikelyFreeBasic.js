import { countRegexMatches } from
'../../../../components/code-editor/code-fixer/fixers/helpers/countRegexMatches.js';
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
	/(^|[\r\n])\s*EndFor\s*([\r\n]|$)/i, // Free Basic would use 'next' instead.

	/(^|[\r\n])\s*(\d+[ \t]+)?end[ \t]+if\s*[\r\n]/i,
		// FreeBasic uses endif instead of having a whitespace between the end and if.

	/(^|\s)Turtle\s*\.\s*(Angle|CreateFigure|DirectTurn|FillFigure|Hide|MoveTo|PenDown|PenUp|Show|Speed|TurnRight|UseAnimation|Width)/,
		// indicator of Small Visual Basic
];

const likelyExpressions = [
	/(^|[\r\n])\s*declare[ \t]+sub[ \t]+[a-z_][a-z_\d]*\(/i,
	/(^|[\r\n])\s*(common[ \t]+)?(shared[ \t]+)?sub[ \t]+[a-z_][a-z_\d]*\(/i,
	/(^|[\r\n])\s*end[ \t]+asm\s*([\r\n]|$)/i,
];

const weakLikelyExpressions = [
	/[\)\s]OrElse\s/,
	/(^|[\r\n])\s*'/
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
	
	if (countRegexMatches(code, weakLikelyExpressions) > 1)
		return true;

	return false;
};