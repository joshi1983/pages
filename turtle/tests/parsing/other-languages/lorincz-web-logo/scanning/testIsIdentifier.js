import { isIdentifier } from
'../../../../../modules/parsing/other-languages/lorincz-web-logo/scanning/isIdentifier.js';
import { testInOutPairs } from
'../../../../helpers/testInOutPairs.js';

export function testIsIdentifier(logger) {
	const cases = [
		{'in': ':=', 'out': false},
		{'in': ';', 'out': false},
		{'in': '+', 'out': false},
		{'in': '-', 'out': false},
		{'in': '=', 'out': false},
		{'in': '/', 'out': false},
		{'in': '!', 'out': false},
		{'in': '&', 'out': false},
		{'in': '|', 'out': false},
		{'in': 'p.y', 'out': false},
		{'in': 'x', 'out': true},
		{'in': 'X', 'out': true},
		{'in': 'X1', 'out': true},
	];
	testInOutPairs(cases, isIdentifier, logger);
};