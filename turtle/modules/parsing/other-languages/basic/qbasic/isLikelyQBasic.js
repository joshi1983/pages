import { countRegexMatches } from
'../../../../components/code-editor/code-fixer/fixers/helpers/countRegexMatches.js';
import { matchesARegex } from
'../../../../components/code-editor/code-fixer/fixers/helpers/matchesARegex.js';
import { naiveStripComments } from '../../../naiveStripComments.js';
import { naiveStripQBasicComments } from './naiveStripQBasicComments.js';

const appleSoftBasicExpressions = [
	/(^|[\s:])GR\s*[\r\n:]/i,
	/(^|[\s:])HLIN\s[a-z\d]/i,
	/(^|[\s:])VLIN\s[a-z\d]/i,
	/(^|[\s:])COLOR\s*=\s*[a-z\d]/i
];

const unlikelyExpressions = [
	// indicators of Ada
	/(^|[\r\n])\s*with[ \t]+Ada\s*./,

	// indicators of AMOS BASIC:
	/(^|[\r\n])\s*Screen[ \t]+(Display|Hide|Open)[ \t]+\d+[ \t]*([\r\n:,]|$)/,

	// indications of Applesoft BASIC:
	/([\r\n:]|^)[ \t]*([1-9]\d*[ \t]+)?(hgr|hgr2)[ \t]*([ \t]REM.*)?([\r\n:]|$)/i,
	/([\r\n:]|^)[ \t]*([1-9]\d*[ \t]+)?hplot[ \t]+[1-9a-z_]/i,

	// indicators of Atari Turbo Basic XL
	/(^|[\r\n])[ \t]*[1-9][0-9]*[ \t]+DRAWTO[ \t]+[a-z][a-z_0-9]*[ \t]*,[ \t]*[a-z][a-z_0-9]*/i,
			// for example, 120 DRAWTO x,y
	/(^|[\r\n])[ \t]*[1-9][0-9]*[ \t]+TEXT[ \t]+\d+[ \t]*,[ \t]*\d+[ \t]*,[ \t]*"/,
			// for example, 150 TEXT 4,12,"HAPPY NEW YEAR 2026!!"

	// indicators of Basic 256
	/(^|[\r\n])[ \t]*#/,
	/(^|[\r\n])[ \t]*fastgraphics\s*(['\r\n]|$)/i,
	/(^|[\r\n])[ \t]*graphsize[ \t]+\d+[ \t]*,/i,

	// indicators of Batch
	/(^|[\r\n])[ \t]*@echo[ \t](on|off)[\s&]/i,
	/(^|[\r\n])[ \t]*goto[ \t]:/i,

	// indicators of Bazz Basic
	/(^|[\r\n])\s*\[[ ]*(inits|main|start|title)[ ]*\]/,

	// indicators of BCPL
	/(^|[\r\n])\s*GET[ \t]+"LIBHDR"/,
	/(^|[\r\n])\s*GLOBAL[ \t]+\$[ \t]*\(/,
		
	// indicators of WebLogo and many versions of Logo code
	/([\r\n]|^)[ \t]*(fd|forward)\s+[0-9][1-9]*[\r\n]/i,
	/([\r\n]|^)[ \t]*\;/, // start of comment
	/([\r\n]|^)[ \t]*to[ \t]+[a-z]/i, // start of procedure definition 

	// indicators of Basic Fusion
	/(^|[\r\n])\s*END[ \t]+OBJECT\s*([\r\n]|$)/i,
	/(^|[\r\n])\s*fastgraphics[ \t]*([\r\n]|$)/i, // used in both Basic Fusion and Play Basic
	/(^|[\r\n])\s*(FONTDATA|playmusic|playsound|printfont)[ \t]+\d/i,
	/(^|[\r\n])\s*SETFONT[ \t]+"/i,
	/(^|[\r\n])\s*TRI[ \t]*\(\s*\d+\s*,/i,

	// indicators of Basil Basic
	/([\r\n]|^)[ \t]*println[ \t]["a-z]/i,
	/[ \t=,](AUDIO_CLOSE%|AUDIO_MONITOR\%|DAW_ERR\$)[ \t]*\(/i,
	/([\r\n]|^)[ \t]*DIM[ \t]+[a-z_][a-z_0-9]*[@%\$]?[ \t]+AS[ \t]+CLASS[ \t]*\(/i,
	/([\r\n]|^)[ \t]*end[ \t]+func[ \t]*([\r\n]|$)/i,
	/([\r\n]|^)[ \t]*for[ \t]+each[ \t]+[a-z_]/i,
	/([\r\n]|^)[ \t]*}\s*NEXT[ \t]*([\r\n]|$)/i,
	/([\r\n]|^)[ \t]*DAW_RESET[ \t]*([\r\n]|$)/i,
	/([\r\n]|^)[ \t]*#USE[ \t]+[A-Z]/,

	// indicators of BBC Basic
	/(\s|^)ENDWHILE(\s|$)/i,
	/(^|[\r\n])[ \t]*(\d+[ \t]+)?\[[ \t]*OPT[ \t]+[a-z\d]/i,

	// indicators of Chipmunk Basic
	/([\r\n]|^)[ \t]*(\d+[ \t]+)?graphics[ \t]+(color|fillrect|pensetup|rect|textsetup)[ \t]+/i,

	// indicators of HTBasic
	/([\r\n]|^)[ \t]*(\d+[ \t]+)?clear[ \t]+screen[ \t]*([\r\n!]|$)/i,
	/(^|[\r\n])[ \t]*(\d+[ \t]+)?SUBEND[ \t]*([\r\n]|$)/i,

	// indicators of Liberty BASIC
	/(^|[\r\n])[ \t]*\[[a-z_]+\]/i,

	// indicators of Micro(A) BASIC
	/(^|[\r\n])[ \t]*([bfw]color)[ \t]+(\d{1,3}|[a-z]+)[ \t]*,/i,
	/([\r\n]|^)[ \t]*func[ \t]+[a-z]+\s*\(/i,

	// indicators of pBasic
	/([\r\n]|^)[ \t]*var[ \t]+[a-z_][a-z_\d]*[$]?[ \t]*:[ \t]*(Bool|Float|Int|String)/i,
	/(^|[\r\n])\s*var[ \t]+[a-z_][a-z_\d]*[\$]?/i,

	// indicators of PlayBasic
	/([\r\n]|^)[ \t]*endif[ \t]*([\r\n]|$)/i, // QBASIC uses separate END IF keywords instead of endif.

	/(^|[\r\n])[ \t]*Sync[ \t]*([\r\n]|$)/i,
		// used in both Play Basic and Basic Fusion
		// Should not be found in QBasic code.

	// indicators of Sinclair Basic
	/(\s|^)def\s+fn[ ]+[a-z_]+[%$]?\s*\(/i,
	/([\r\n:]|^)[ \t]*([1-9]\d*[ \t]+)?(border|ink|paper)[ \t]+\d+[ \t]*([\r\n:]|$)/i,

	// indicators of Sonic Webturtle
	/([\r\n]|^)[ \t]*repeat[ \t][1-9]\d*[ \t]*[\r\n]/i,
	/([\r\n]|^)[ \t]*showturtle[ \t]*[\r\n]/i,
	/([\r\n]|^)#[ \t]+[a-z]/i,

	// indicators of Small Visual Basic
	/([\r\n]|^)[ \t]*(GraphicsWindow|Turtle)\s*\.\s*[a-zA-Z_]+/,
	/([\r\n]|^)[ \t]*End(Function|If|Sub|While)(\s|$)/,

	// indicators of Tektronix 405x BASIC
	/(^|[\s:])[ \t]*(\d+[ \t]+)?GO[ \t]+TO[ \t]+\d+/i, // QBASIC has goto with no space in it.
	/(^|[\s:])[ \t]*(\d+[ \t]+)?print[ \t]+\@\d/i, // for example, 210 PRINT @32,26:2
	/(^|[\s:])[ \t]*(\d+[ \t]+)?(RDRAW|RMOVE|ROTATE)[ \t]+-?\d+[ \t]*,/i,

	// indicators of Texas Instruments 99/4A
	/(^|[\r\n])[ \t]*\d+[ \t]+CALL[ \t]+(COLOR|HCHAR|VCHAR)[ \t]*\(/i,

	// indicators of Tandy's TRS-80 BASIC
	/(^|[\r\n])[ \t]*\d+[ \t]+PAUSE[ \t]+"/,

	// indicators of BBC Basic
	/(\s|^)endproc[ \t]*(\n|$)/i,
	/(\n|^)[ \t]*([1-9][0-9]*[ \t]+)?mode[ \t]+([1-9][0-9]*|[a-z_][a-z_0-9]*)(\s|$)/i,
	/(\n|^)[ \t]*([1-9][0-9]*[ \t]+)?move[ \t]+([1-9][0-9]*|[a-z_][a-z_0-9]*)[ \t]*\,/i,
	/(\s|^)vdu[ \t]+[1-9][0-9]*\s*\,/i,

	// indicators of Commodore BASIC
	/([\r\n:]|^)[ \t]*(\d+[ \t]+)?line(\s+-?\d|\s*,)/i,
	/([\r\n:]|^)[ \t]*(\d+[ \t]+)?GETKEY[ \t]+[a-z]+\$/i,
	/([\r\n:]|^)[ \t]*(\d+[ \t]+)?PLOT[ \t]+[a-z_][a-z_\d]*[ \t]*,[ \t]*[a-z_][a-z_\d]*/i,

	// indicators of Vintage Basic
	/(^|[\r\n])\s*\d+[ \t]+\?"/,
		// ? is short for print in QBasic but QBasic would automatically replace with PRINT as the code was formatted.
		// The automatic formatting would make ? extremely rare as an alias for 'PRINT'.
		// Vintage Basic and some other Basic dialects use ? much more often.

	// indicators of Visual BASIC
	/(^|[\r\n])\s*[a-z_][a-z_\d]*[ \t]*=[ \t]*(InputBox|MsgBox)[ \t]*\(/i,
	/(^|[\r\n])\s*(Private|Public)[ \t]+(Function|Sub)[ \t]+[a-z][a-z_\d]*[ \t]*\(/i,
	/(^|[\r\n])\s*MsgBox[ \t]+"/i,

	// indicators of Visual Basic.net
	/(^|[\r\n])\s*Imports[ \t]+[A-Za-z_][A-Za-z\d_]*\s/,
	/(^|[\r\n])\s*Module[ \t]+[A-Za-z_][A-Za-z\d_]*\s/,
];

const likelyExpressions = [
/(^|\s)circle\s+step\s*\(/i,
/(^|\s)circle\s*\(\s*[1-9]+\s*,\s*[1-9]+\s*\),/i,
/(^|\n)[ \t]*COLOR\s*\,\s*\d+[ \t]*([\r\n']|$)/i,
/(^|[\s:])COMMON[ \t]+SHARED[ \t]+[a-z_][a-z_\d]*/i,
/(^|\s)declare\s+(function|sub)\s+[a-z_][a-z_0-9]*[&$%!]?/i,
/(^|\s)dim\s+[a-z_][a-z0-9_]*[!\$%&]?\s*\(\s*[0-9]+\s+to\s+[0-9]+\s*\)\s/i,
/(^|\s)dim\s+[a-z_][a-z0-9_]*[!\$%&]?\s+as\s+[a-z]+/i,
/(^|\s)dim\s+[a-z_][a-z0-9_]*[!\$%&]?\([1-9][0-9]*\)\s+/i,
/(^|\s)dim\s+shared\s+[a-z_][a-z0-9_]*[!\$%&]?\([1-9][0-9]*\)\s+/i,
/(^|\n)[ \t\r]*DO\s+UNTIL\s+[a-zA-Z][a-zA-Z0-9]*/,
/(^|\s)end\s+(def|function|sub)\s*\n/i,

/(^|\s)for\s+[a-z_][a-z_0-9]*\s*=\s*(-?[1-9][0-9]*|[a-z_][a-z_0-9]*)\s+to\s+[0-9]+\s+step\s+-?[1-9][0-9]*/i,
/(^|\s)for\s+[a-z_][a-z_0-9]*\s*=\s*(-?[0-9]+|[a-z_][a-z_0-9]*)\s+to\s+[0-9]+\s*('|do|for|if|print|while)/i,
/(^|\s)GOSUB\s+[a-zA-Z_][a-zA-Z_0-9]*[!#%&]?(\s|'|$)/,
/(^|\n)REM\s/i,
/(^|\s)if\s+[a-z_][a-z_0-9]*[&!%$]\s*[=<>]\s*"[a-z]"\s*then\s+[a-z_][a-z_0-9]*[&!%$]?\s*=\s/i,
/(^|[\=>efl])\s*INKEY\$\s*([:<=\r\n]|$)/i,
/(^|\s)input\s+[\"”][^"”]*[\"”]\s*;[a-z]+/i,
/(^|\s)INPUT\s*"[^"\n]*"[,;]\s*[a-zA-Z_]/,
/(^|\s)INPUT\s*'[^'\n]*'[,;]\s*[a-zA-Z_]/,
/(^|\s)INPUT\s+[a-zA-Z_][a-zA-Z_0-9]*\$(\s|$)/,
/(^|\s)INPUT\s*”[^”]*”\s*;\s*[a-zA-Z_][a-zA-Z_0-9]*(\s|$)/,

/(^|\s)line\s+-\(\s*[^\(\)\,]+\s*\,\s*[^\(\)\,]+\s*\)\,/i,
/(^|\s)line\s+\(\s*[^\(\)\,]+\s*\,\s*[^\(\)\,]+\s*\)-/i,
/(^|\s)line\s+step\s*\(/i,
/(^|\s)line[ \t]+input[ \t]+"/i,
/(^|\s)locate\s+[1-9][0-9]*\s*,\s*[1-9][0-9]*(\s|$)/i,
/(^|\s)loop\s+while\s+[a-z_]/i,
/(^|\n)[ \t\r]*next\s+[a-z_][a-z_0-9]*[&!%]?\n/i,
/(^|\s)on\s+[a-z_][a-z_0-9]*\s+(gosub|goto)\s+[a-z_0-9]+/i,
/(^|\s)paint\s*\(\s*[1-9]+\s*,\s*[1-9]+\s*\),/i,
/(^|\s)PRINT\s+[a-zA-Z_][a-zA-Z0-9_]*\s*;\s*"[^"]*"\s*;/,
/(^|\s)PRINT\s*\n\s*(DO|END|FOR|GOSUB|GOTO|IF|PRINT|WHILE)(\s|$)/i,
// print is a common command in many other languages and variants but
// specifying no arguments is very unique to QBasic.

/(^|\s)pset\s+\(\s*[^\(\)\,]+\s*\,\s*[^\(\)\,]+\s*\)\,/i,
/(^|\s)pset\s+step\s*\(/i,
/(^|[:\s])randomize\s+timer(\s|$)/i,
/(^|[:\s])SCREEN\s*([1-9]|1[0-3])(\s|$)/,
// s* because "SCREEN2" is sometimes written instead of "SCREEN 2".

/(^|\s)system\s+(function|sub)\s+[a-z_]/i,
/(^|\s)while\s+inkey$\s*[=<>]/i,
/(^|\s)while\s+[a-z0-9\s\.,<>=%#$\^&*-+()!]+\swend(\s|$)/i,
/(^|\s)width\s+[1-9][0-9]*,\s*[1-9][0-9]*(\s|$)/i,
/,\s*&H/, // hex data value
/(^|[:\s])goto\s+[0-9]+\s*(\n|else|end)/i // some Logo varients use "goto" like WebLogo's jumpTo command.
	// They won't goto a single integer, though.
];

const weakLikelyExpressions = [
	/(^|[\r\n])[ \t]*\d+[ \t]+'/,
	/[ \t=+]SPACE\$[ \t]*\(\d+[ \t]*\)/,
];

function isTooLikelyAppleSoftBasic(code) {
	return countRegexMatches(code, appleSoftBasicExpressions) >= 2;
}

export function isLikelyQBasic(code) {
	const trimmedCode = naiveStripComments(code);
	const qbTrimmedCode = naiveStripQBasicComments(trimmedCode);
	if (matchesARegex(unlikelyExpressions, qbTrimmedCode))
		return false;

	if (isTooLikelyAppleSoftBasic(qbTrimmedCode))
		return false;

	if (matchesARegex(likelyExpressions, code))
		return true;

	if (countRegexMatches(code, weakLikelyExpressions) > 1)
		return true;

	return false;
};