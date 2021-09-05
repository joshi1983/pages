import { isStrictIdentifier } from
'../../../../../modules/parsing/other-languages/lorincz-web-logo/scanning/isStrictIdentifier.js';
import { testInOutPairs } from
'../../../../helpers/testInOutPairs.js';

export function testIsStrictIdentifier(logger) {
	const cases = [
		{'in': 'new', 'out': false},
		{'in': 'learn', 'out': false},
		{'in': ':=', 'out': false},
		{'in': ';', 'out': false},
		{'in': 'p.y', 'out': false},
		{'in': 'x', 'out': true},
		{'in': 'X', 'out': true},
		{'in': 'X1', 'out': true},
	];
	testInOutPairs(cases, isStrictIdentifier, logger);
};