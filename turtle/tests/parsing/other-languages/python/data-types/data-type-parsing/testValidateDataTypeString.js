import { testInOutPairs } from
'../../../../../helpers/testInOutPairs.js';
import { validateDataTypeString } from
'../../../../../../modules/parsing/other-languages/python/data-types/data-type-parsing/validateDataTypeString.js';

function isValid(types) {
	const message = validateDataTypeString(types);
	return message === undefined;
}

export function testValidateDataTypeString(logger) {
	const cases = [
		{'in': 'bool', 'out': true},
		{'in': 'bool|dict|list|num|tuple', 'out': true},
		{'in': 'bool|dict|classInstance(className=x)|list|num|tuple', 'out': true},
		{'in': 'dict', 'out': true},
		{'in': 'list', 'out': true},
		{'in': 'num', 'out': true},
		{'in': 'string', 'out': true},
		{'in': 'tuple', 'out': true},
		{'in': 'bool|list', 'out': true},
		{'in': 'bool|list|string', 'out': true},
		{'in': 'bool|tuple', 'out': true},
		{'in': 'classInstance(className=turtle.Screen)', 'out': true},
		{'in': 'classInstance(className=x)', 'out': true},
		{'in': 'classInstance(className=x,className=y)', 'out': false},
		{'in': 'classInstance(className=x)(className=y)', 'out': false},
		{'in': 'classInstance(className=x)()', 'out': false},
		{'in': 'classInstance(className=)', 'out': false},
		{'in': 'classInstance(className)', 'out': false},
		{'in': 'classInstance()', 'out': false},
		{'in': 'classInstance()()', 'out': false},
		{'in': 'classInstance', 'out': false},
		{'in': 'bool<', 'out': false},
		{'in': 'bool>', 'out': false},
		{'in': 'bool(', 'out': false},
		{'in': 'bool()', 'out': false},
		{'in': 'bool(className=x)', 'out': false},
		{'in': 'bool|', 'out': false},
		{'in': 'bool:', 'out': false},
		{'in': 'b', 'out': false},
		{'in': 'list1', 'out': false},
		{'in': 'tuple1', 'out': false},
	];
	testInOutPairs(cases, isValid, logger);
};