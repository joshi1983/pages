import { matchesARegex } from '../../../components/code-editor/code-fixer/fixers/helpers/matchesARegex.js';

const antisignals = [
	/(^|[\r\n])\s*const[ \t]+[a-zA-Z_]+[ \t]*=[ \t]*@import\([ \t]*"std"[ \t]*\)/,
	/(^|[\r\n])\s*const[ \t]+[a-zA-Z_]+[ \t]*=[ \t]*@cImport\(/,
	/(^|[\r\n])\s*@cInclude[ \t]*\([ \t]*"/,

	// indicators of Gleam
	/(^|[\r\n])\s*import[ \t]+(gleam|gleeunit)[ \t]*([\r\n]|\/[ \t]*[a-z_])/,

	// indicators of many Basic dialects
	/(^|\s)DIM[ \t]+[a-z]\s/i,

	/(^|[\r\n])\s*#[ \t]/,
		// could match Ultimate Basic, pBasic, Python
		
	// indicators of Ultimate Basic
	/(^|[\r\n])\s*gcls[ \t]*([\r\n]|$)/i,
	/(^|[\r\n])\s*color[ \t]+(bg|border|pen|text)[ \t]+\d+\s*([\r\n]|$)/i,
	/(^|[\r\n])\s*const[ \t]+[a-z_][a-z_\d]*[ \t]*=/i,
		// Rust supports const but it will indicate data type after the identifier.
		// The pattern here would match something like const x = 3
		// in Rust, you might have const x: i32 = 3.

	// indicators of WGSL
	/(^|[\r\n])\s*@(builtin|location)\(/,
	/(^|[\r\n])\s*@(fragment|vertex)\s/,
];

const signals = [
	/(^|[\r\n])[ \t]*fn\s+[a-zA-Z_][a-zA-Z_\d]*\s*\(/,
		// might match some Zig, Gleam, Ultimate Basic code too.

	/(^|[\r\n])[ \t]*use\s+turtle\s*::\s*{/
];

export function isLikelyRustTurtle(code) {
	if (matchesARegex(antisignals, code))
		return false;
	if (matchesARegex(signals, code))
		return true;
	return false;
};