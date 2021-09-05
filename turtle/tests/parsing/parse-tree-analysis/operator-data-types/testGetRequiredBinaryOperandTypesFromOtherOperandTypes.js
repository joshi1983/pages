import { comparisonOperators, getRequiredBinaryOperandTypesFromOtherOperandTypes } from
'../../../../modules/parsing/parse-tree-analysis/operator-data-types/getRequiredBinaryOperandTypesFromOtherOperandTypes.js';
import { Operators } from
'../../../../modules/parsing/Operators.js';
import { testInOutPairs } from
'../../../helpers/testInOutPairs.js';
import { wrapAndCall } from
'../../../helpers/wrapAndCall.js';

function testComparisonSymbols(logger) {
	for (const symbol of comparisonOperators) {
		const info = Operators.getOperatorInfo(symbol);
		if (info === undefined)
			logger(`Unable to find operator information for name ${symbol}`);
	}
}

function testGeneral(logger) {
	const cases = [
		{'inArgs': ['<', 'num'], 'out': 'num'},
		{'inArgs': ['<', 'num(finite)'], 'out': 'num'},
		{'inArgs': ['<', 'num(finite,min=0)'], 'out': 'num'},
		{'inArgs': ['<', 'string'], 'out': 'string'},
		{'inArgs': ['<', 'num|string'], 'out': 'num|string'},
		{'inArgs': ['<', ''], 'out': 'num|string'},
		{'inArgs': ['<', 'bool|list|num|plist|string|transparent'], 'out': 'num|string'},
		{'inArgs': ['>', 'num'], 'out': 'num'},
		{'inArgs': ['>=', 'num'], 'out': 'num'},
		{'inArgs': ['<=', 'num'], 'out': 'num'},
		{'inArgs': ['*', 'num'], 'out': 'num'},
		{'inArgs': ['*', 'num|string'], 'out': 'num'},
		{'inArgs': ['*', 'bool|list|num|plist|string|transparent'], 'out': 'num'},
		{'inArgs': ['+', 'num'], 'out': 'num'},
		{'inArgs': ['-', 'num'], 'out': 'num'},
	];
	testInOutPairs(cases, getRequiredBinaryOperandTypesFromOtherOperandTypes, logger);
}

export function testGetRequiredBinaryOperandTypesFromOtherOperandTypes(logger) {
	wrapAndCall([
		testComparisonSymbols,
		testGeneral
	], logger);
};