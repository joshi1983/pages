import { processSanitizeTestCases } from './processSanitizeTestCases.js';
import { sanitizeColons } from
'../../../../../../modules/parsing/other-languages/python/scanning/token-sanitizers/sanitizeColons.js';

export function testSanitizeColons(logger) {
	const cases = [
		{'code': '', 'tokens': []},
		{'code': 'x[::2]', 'tokens': ['x', '[', ':', ':', '2', ']']},
		{'code': 'x[0:10:2]', 'tokens': ['x', '[', '0', ':', '10', ':', '2', ']']},
		{'code': 'try print "hi"',
			'tokens': ['try', ':', 'print', '"hi"']},
		{'code': 'try print "hi" finally print "finally"',
			'tokens': ['try', ':', 'print', '"hi"', 'finally', ':', 'print', '"finally"']}
	];
	processSanitizeTestCases(cases, sanitizeColons, logger);
};