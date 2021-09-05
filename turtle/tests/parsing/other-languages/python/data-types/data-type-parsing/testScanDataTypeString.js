import { processScanTestCases } from
'../../../../processScanTestCases.js';
import { scanDataTypeString } from
'../../../../../../modules/parsing/other-languages/python/data-types/data-type-parsing/scanDataTypeString.js';

export function testScanDataTypeString(logger) {
	const cases = [
		{'code': '', 'tokens': []},
		{'code': 'bool', 'tokens': ['bool']},
		{'code': 'list', 'tokens': ['list']},
		{'code': 'num', 'tokens': ['num']},
		{'code': 'bool|num', 'tokens': ['bool', '|', 'num']},
		{'code': 't()', 'tokens': ['t', '(', ')']},
		{'code': 'classInstance(className=turtle.Screen)', 'tokens': [
			'classInstance', '(', 'className', '=', 'turtle.Screen', ')']
		}
	];
	processScanTestCases(cases, scanDataTypeString, logger);
};