import { DataTypes } from
'../../../../../modules/parsing/data-types/DataTypes.js';
import { findToken } from
'../../../../helpers/findToken.js';
import { flatten } from
'../../../../../modules/parsing/generic-parsing-utilities/flatten.js';
import { getMockTokenTypesMap } from
'./getMockTokenTypesMap.js';
import { getRequiredTypesForVariableAtToken } from
'../../../../../modules/parsing/parse-tree-analysis/variable-data-types/variable-assignment-scopes/getRequiredTypesForVariableAtToken.js';
import { isInProcedure } from
'../../../../../modules/parsing/parse-tree-analysis/isInProcedure.js';
import { LogoParser } from
'../../../../../modules/parsing/LogoParser.js';
import { testInOutPairs } from
'../../../../helpers/testInOutPairs.js';
import { TestParseLogger } from
'../../../../helpers/TestParseLogger.js';
await LogoParser.asyncInit();

function wrappedGetRequiredTypesForVariableAtToken(logger) {
	return function(inputsInfo) {
		const code = inputsInfo.code;
		const parseLogger = new TestParseLogger(logger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		if (tree !== undefined) {
			const tokens = flatten(tree);
			const startToken = findToken(inputsInfo.startToken, tokens, logger);
			const mightBeGlobal = !isInProcedure(startToken);
			const tokenTypesMap = getMockTokenTypesMap(tree, inputsInfo.tokenTypes, logger);
			const tokenValuesMap = new Map();
			const result = getRequiredTypesForVariableAtToken('x', startToken, mightBeGlobal,
				tokenTypesMap, tokenValuesMap);
			return DataTypes.stringify(result);
		}
	};
}

export function testGetRequiredTypesForVariableAtTokenTracingAfterInstructionList(logger) {
	const cases = [
		{'in': {'code': `if randomRatio < 0.4 [
				make "x 2
				print :x
			]
			forward :x`, 'startToken': {
				'val': 'print'
			}}, 'out': 'num(finite)'
		},
		{'in': {'code': `if randomRatio < 0.4 [
				make "x 2
				print :x
			]
			jumpTo :x`, 'startToken': {
				'val': 'print'
			}}, 'out': 'list<num(finite)>(minlen=2)'
		},
		{'in': {'code': `ifelse randomRatio < 0.4 [
				make "x 2
				print :x
			] [
				forward :x
			]
			jumpTo :x`, 'startToken': {
				'val': 'print'
			}}, 'out': 'list<num(finite)>(minlen=2)'
		},
		{'in': {'code': `ifelse randomRatio < 0.4 [
			] [
				make "x 2
				print :x
			]
			jumpTo :x`, 'startToken': {
				'val': 'print'
			}}, 'out': 'list<num(finite)>(minlen=2)'
		},
		{'in': {'code': `ifelse randomRatio < 0.4 [
				if randomRatio < 0.4 [
					make "x 2
					print :x
				]
			] []
			jumpTo :x`, 'startToken': {
				'val': 'print'
			}}, 'out': 'list<num(finite)>(minlen=2)'
		},
		{'in': {'code': `if randomRatio < 0.4 [
				ifelse randomRatio < 0.4 [
					make "x 2
					print :x
				] []
			]
			jumpTo :x`, 'startToken': {
				'val': 'print'
			}}, 'out': 'list<num(finite)>(minlen=2)'
		},
	];
	testInOutPairs(cases, wrappedGetRequiredTypesForVariableAtToken(logger), logger, {
		'stringifyIn': function(caseInputs) {
			return `code=${caseInputs.code}`;
		}
	});
};