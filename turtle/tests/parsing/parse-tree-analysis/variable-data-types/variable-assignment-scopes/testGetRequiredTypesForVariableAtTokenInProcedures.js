import { DataTypes } from
'../../../../../modules/parsing/data-types/DataTypes.js';
import { getRequiredTypesForVariableAtToken } from
'../../../../../modules/parsing/parse-tree-analysis/variable-data-types/variable-assignment-scopes/getRequiredTypesForVariableAtToken.js';
import { getMockTokenTypesMap } from
'./getMockTokenTypesMap.js';
import { LogoParser } from
'../../../../../modules/parsing/LogoParser.js';
import { ParseTreeTokenType } from
'../../../../../modules/parsing/ParseTreeTokenType.js';
import { testInOutPairs } from
'../../../../helpers/testInOutPairs.js';
import { TestParseLogger } from
'../../../../helpers/TestParseLogger.js';
await LogoParser.asyncInit();

function wrappedGetRequiredTypesForVariableAtTokenInProcedure(logger) {
	return function(inputsInfo) {
		const code = inputsInfo.code;
		const parseLogger = new TestParseLogger(logger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		if (tree !== undefined) {
			const procStarts = tree.children.filter(t => t.type === ParseTreeTokenType.PROCEDURE_START_KEYWORD);
			if (procStarts.length === 1) {
				const procStart = procStarts[0];
				const instructionList = procStart.children[2];
				if (instructionList !== undefined &&
				instructionList.type === ParseTreeTokenType.LIST) {
					const startToken = instructionList.children[0];
					const mightBeGlobal = true;
					const tokenTypesMap = getMockTokenTypesMap(tree, inputsInfo.tokenTypes, logger);
					const tokenValuesMap = new Map();
					const result = getRequiredTypesForVariableAtToken('x', startToken, mightBeGlobal,
						tokenTypesMap, tokenValuesMap);
					return DataTypes.stringify(result);
				}
				else {
					logger(`Expected an instruction list at index 2 but found ${instructionList}`);
				}
			}
			else {
				logger(`Expected exactly 1 procedure but found ${procStarts.length}`);
			}
		}
	};
}

export function testGetRequiredTypesForVariableAtTokenInProcedures(logger) {
	const cases = [
		{'in': {'code': `to p :x
	forward :x
end`}, 'out': 'num(finite)'},
		{'in': {'code': `to p :x
	if :x < 3 [
		forward :x
	]
end`, 'tokenTypes': [
				{'token': {'val': 3}, 'types': 'int(max=3,min=3)'}
			]}, 'out': 'num'
		},
		{'in': {'code': `to p :x
	if :x = 3 [
		forward :x
	]
	if :x = true [
		print :x
	]
end`, 'tokenTypes': [
				{'token': {'val': 3}, 'types': 'int(max=3,min=3)'},
				{'token': {'val': true}, 'types': 'bool'}
			]}, 'out': 'alphacolor|bool|easing|gradient|list|num|plist|string|transparent'
		},
		{'in': {'code': `to p :x
	if :x = 3 [
		forward :x
	]
	if :x = true [
		print :x
	]
	if equal? :x "hi [
		print :x
	]
end`, 'tokenTypes': [
				{'token': {'val': 3}, 'types': 'int(min=3)'},
				{'token': {'val': true}, 'types': 'bool'},
				{'token': {'val': 'hi'}, 'types': 'string(minlen=2)'}
			]}, 'out': 'alphacolor|bool|easing|gradient|list|num|plist|string|transparent'
		},
	];
	testInOutPairs(cases, wrappedGetRequiredTypesForVariableAtTokenInProcedure(logger), logger, {
		'stringifyIn': function(caseInputs) {
			return `code=${caseInputs.code}`;
		}
	});
};