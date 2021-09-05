import { findToken } from
'../../../helpers/findToken.js';
import { flatten } from
'../../../../modules/parsing/generic-parsing-utilities/flatten.js';
import { getRequiredTypesForTokenBasic } from
'../../../../modules/parsing/parse-tree-analysis/variable-data-types/getRequiredTypesForTokenBasic.js';
import { LogoParser } from
'../../../../modules/parsing/LogoParser.js';
import { ParseTreeTokenType } from
'../../../../modules/parsing/ParseTreeTokenType.js';
import { testInOutPairs } from
'../../../helpers/testInOutPairs.js';
import { TestParseLogger } from
'../../../helpers/TestParseLogger.js';

function wrappedGetRequiredTypesForTokenBasic(logger) {
	return function(code) {
		if (typeof code !== 'string')
			throw new Error(`code must be a string but found ${code}`);

		const parseLogger = new TestParseLogger(logger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		const tokens = flatten(tree);
		const xToken = findToken({
			'type': ParseTreeTokenType.VARIABLE_READ,
			'val': 'x'
		}, tokens, logger);
		if (xToken !== undefined) {
			return getRequiredTypesForTokenBasic(xToken);
		}
	};
}

export function testGetRequiredTypesForTokenBasic(logger) {
	const cases = [
		{'in': 'forward :x', 'out': 'num(finite)'},
		{'in': 'jumpTo :x', 'out': 'list<num(finite)>(minlen=2)'},
		{'in': 'print 2 + :x', 'out': 'num'},
		{'in': 'print 2 * :x', 'out': 'num'},
		{'in': 'print 2 / :x', 'out': 'num'},
		{'in': 'print 2 - :x', 'out': 'num'},
		{'in': 'print -:x', 'out': 'num'},
		{'in': 'print sum 1 :x', 'out': 'num'},
		{'in': '(invoke :x)', 'out': 'cproc:0'},
		{'in': 'for ["i :x 10] []', 'out': 'num'},
		{'in': 'for ["i 0 :x] []', 'out': 'num'},
		{'in': 'for ["i 0 10 :x] []', 'out': 'num'},
	];
	testInOutPairs(cases, wrappedGetRequiredTypesForTokenBasic(logger), logger);
};