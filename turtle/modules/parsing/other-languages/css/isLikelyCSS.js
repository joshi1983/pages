import { matchesARegex } from
'../../../components/code-editor/code-fixer/fixers/helpers/matchesARegex.js';

const unlikelyRegexes = [
	// indicators of Lorincz Web Logo and KTurtle
	/(^|[\r\n])\s*learn[ \t]+[a-zA-Z_]/i,
	/(^|[\r\n])\s*(rep|repeat)[ \t]+\d+[ \t]*\{/i,

	// indicators of Apex ( from Salesforce)
	/(^|[\r\n])\s*(global\s+)?static\s+(Boolean|Datetime|Double|ID|Long|Null|String)\s/, 

	// some indicators of WebLogo and other Logo dialects:
	/(^|\s)(back|backward|fd|forward|setpensize|setpenwidth)\s+\d+/i,
	/(^|\s)repeat\s+\d+\s*\[/i,
	
	// indicators of JAI (from Jonathan Blow)
	/(^|[\r\n])[ \t]*#import[ \t]+"/,
	
	// indicators of POV-ray
	/(^|[\r\n])\s*#include[ \t]+"[a-z]/,

	// indicators of JavaScript:
	/(^|[\r\n])\s*function[ \t]+"[a-zA-Z_]/,
	/(^|\s)function\s+/, // part of a function implementation in JavaScript
	/[\s|{]case\s*:\s+/, // part of a switch statement in JavaScript

	// indicators of Python
	/(^|\s)from\s+turtle\s+import(\s|^)/,
	/(^|\s)import\s+turtle(\s|^)/
];

const likelyRegexes = [
	/(^|\s)@media\s*(\(|only|print|screen)/, // media section
	/(^|[\s|+~])(a|article|body|div|footer|h1|h2|h3|h4|h5|header|html|ol|p|section|span|strong|table|td|tr|ul)\s*\{/i, // tag-name selector
	/(^|[\s|+~a-z])\[[^\[\]\{\}]+\]\s*\{/i, // attribute selector 
	/(^|\s)[\.#][a-z_][a-z_\d]*\s*\{/i, // id-selector or class name selector
];

export function isLikelyCSS(code) {
	if (matchesARegex(unlikelyRegexes, code))
		return false;
	if (matchesARegex(likelyRegexes, code))
		return true;
	return false;
};