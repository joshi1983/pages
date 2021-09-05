import { DataTypes } from '../../../modules/parsing/data-types/DataTypes.js';
await DataTypes.asyncInit();

export function testDataTypesMayBeCompatibleWithValue(logger) {
	const cases = [
		{'types': 'alphacolorstring', 'val': 'red', 'out': false},
			// red is a colorstring but not alphacolorstring
		{'types': 'alphacolorstring', 'val': '#f00', 'out': false},
			// #f00 is a colorstring but not alphacolorstring
		{'types': 'int', 'val': 4, 'out': true},
		{'types': 'int', 'val': 4.3, 'out': false},
		{'types': 'num', 'val': 4, 'out': true},
		{'types': 'num', 'val': 4.4, 'out': true},
		{'types': 'num', 'val': Infinity, 'out': true},
		{'types': 'num', 'val': -Infinity, 'out': true},
		{'types': 'num', 'val': undefined, 'out': false},
		{'types': 'num', 'val': NaN, 'out': false},
		{'types': 'num(unfinite)', 'val': 4, 'out': false},
		{'types': 'num(unfinite)', 'val': 4.4, 'out': false},
		{'types': 'num(unfinite)', 'val': Infinity, 'out': true},
		{'types': 'num(unfinite)', 'val': -Infinity, 'out': true},
		{'types': 'num(finite)', 'val': 4, 'out': true},
		{'types': 'num(finite)', 'val': 4.4, 'out': true},
		{'types': 'num(finite)', 'val': Infinity, 'out': false},
		{'types': 'num(finite)', 'val': -Infinity, 'out': false},
		{'types': 'num(finite)', 'val': NaN, 'out': false},
		{'types': 'num(finite)', 'val': undefined, 'out': false},
		{'types': 'bool', 'val': 4, 'out': false},
		{'types': 'string', 'val': 4, 'out': false},
		{'types': 'string', 'val': [], 'out': false},
		{'types': 'string', 'val': "hi", 'out': true},
		{'types': 'string(minlen=6)', 'val': "red", 'out': false},
		{'types': 'string(minlen=4)', 'val': "red", 'out': false},
		{'types': 'string(minlen=3)', 'val': "red", 'out': true},
		{'types': 'list', 'val': [], 'out': true},
		{'types': 'cproc', 'val': 'p', 'out': true}, // yes, if there is a procedure named p.
		{'types': 'cproc', 'val': 'red', 'out': true}, // yes, if there is a procedure named red.
		{'types': 'cproc', 'val': '#fff', 'out': false},
		{'types': 'colorstring', 'val': ['red'], 'out': false},
		{'types': 'colorstring', 'val': 'red', 'out': true},
		{'types': 'colorstring', 'val': '#123', 'out': true},
		{'types': 'colorstring', 'val': '#112233', 'out': true},
		{'types': 'colorstring', 'val': '#1234', 'out': false}, // #1234 would be an alphacolorstring but not a colorstring because the 1 represents alpha channel value
		{'types': 'colorlist', 'val': ['red'], 'out': false},
		{'types': 'colorlist', 'val': [0, 100, 200], 'out': true},
		{'types': 'list<num>', 'val': ['red'], 'out': false},
		{'types': 'list<list<num>>', 'val': [], 'out': true},
		{'types': 'list<list<num>(minlen=2)>', 'val': [], 'out': true},
		{'types': 'list<list<list<num>(minlen=2)>(minlen=2)>', 'val': [], 'out': true},
		{'types': 'list<num>(minlen=2)', 'val': [0, 100], 'out': true},
		{'types': 'list<list<num>(minlen=2)>(minlen=2)', 'val': [], 'out': false},
		{'types': 'list<list<num>(minlen=2)>(minlen=2)', 'val': [[0, 100]], 'out': false},
		{'types': 'list<list<num>(minlen=2)>(minlen=2)', 'val': [[0, 100], [100, 100]], 'out': true},
		{'types': 'list<list<list<num>(minlen=2)>(minlen=2)>', 'val': [[[0, 100], [100, 100]]], 'out': true},
		{'types': 'list<list<list<num>>>', 'val': [], 'out': true},
		{'types': 'colorlist', 'val': [0, 0, 0], 'out': true},
	];
	cases.forEach(function(caseInfo, index) {
		const types = new DataTypes(caseInfo.types);
		const result = types.mayBeCompatibleWithValue(caseInfo.val);
		if (result !== caseInfo.out) {
			logger(`Case ${index}, expected ${caseInfo.out} but got ${result}`);
		}
	});
};