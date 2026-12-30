import { addScopesForPropertyLists } from '../../../../../modules/parsing/parse-tree-analysis/variable-data-types/variable-assignment-scopes/addScopesForPropertyLists.js';
import { evaluateTokensBasic } from '../../../../../modules/parsing/parse-tree-analysis/variable-data-types/evaluateTokensBasic.js';
import { evaluateTokensWithVariables } from '../../../../../modules/parsing/parse-tree-analysis/variable-data-types/evaluateTokensWithVariables.js';
import { findToken } from
'../../../../helpers/findToken.js';
import { flatten } from
'../../../../../modules/parsing/generic-parsing-utilities/flatten.js';
import { getAnalyzedVariables } from '../../../../../modules/parsing/parse-tree-analysis/variable-data-types/getAnalyzedVariables.js';
import { getCachedParseTreeFromCode } from '../../../../helpers/getCachedParseTreeFromCode.js';
import { getProcedureFromAnyTokenInProcedure } from '../../../../../modules/parsing/parse-tree-analysis/variable-data-types/getProcedureFromAnyTokenInProcedure.js';
import { getTokensByType } from '../../../../../modules/parsing/generic-parsing-utilities/getTokensByType.js';
import { ParseTreeTokenType } from '../../../../../modules/parsing/ParseTreeTokenType.js';
import { prefixWrapper } from '../../../../helpers/prefixWrapper.js';

export function testAddScopesForPropertyLists(logger) {
	const cases = [
		{'code': ''},
		{'code': 'make "x createPList\nsetProperty "x 0 "red\nprint :x\nsetProperty "x 0.5 "brown'},
		{'code': 'make "x createPList\nsetProperty2 :x 0 "red\nprint :x\nsetProperty2 :x 0.5 "brown'},
		{'code': 'make "x createPList\nprint :x', 'singleValue': new Map()},
		{'code': 'make "x createPList\nsetProperty "x 0 "red\nprint :x',
			'singleValue': new Map([[0, "red"]])},
		{'code': 'make "x createPList\nsetProperty "x 0 "red\nsetProperty "x 1 "blue\nprint :x',
			'singleValue': new Map([[0, "red"], [1, "blue"]])},
		{'code': 'make "x createPList\nsetProperty2 :x 0 "red\nsetProperty2 :x 1 "blue\nprint :x',
			'singleValue': new Map([[0, "red"], [1, "blue"]]),
			'scopeAtChecks': [
			]},
		{'code': 'make "x createPList2 []\nsetProperty "x 0 "red\nprint :x\nsetProperty "x 0.5 "brown'},
		{'code': 'make "x createPList2 []\nsetProperty2 :x 0 "red\nprint :x\nsetProperty2 :x 0.5 "brown'},
		{'code': `to animation.setup
	localmake "x createPList
	setProperty2 :x "duration 10
	print :x
end`,
			'singleValue': new Map([['duration', 10]])
		},
		{'code': `to createLinearGradientFrom :gradientInfo :scale
	localmake "points [first :gradientInfo item 2 :gradientInfo]
	localmake "stopsInfo last :gradientInfo
	localmake "x createPList

	repeat count :stopsInfo [
		localmake "stopInfo item repcount :stopsInfo
		setProperty2 :x first :stopInfo last :stopInfo
	]

	print :x
end`, 'singleValue': undefined}
	];
	cases.forEach(function(caseInfo, index) {
		const cachedParseTree = getCachedParseTreeFromCode(caseInfo.code, logger);
		const variables = getAnalyzedVariables(cachedParseTree);
		const tokenValueMap = evaluateTokensBasic(cachedParseTree.getAllTokens());
		const plogger = prefixWrapper(`Case ${index}. caseInfo = ${JSON.stringify(caseInfo)}`, logger);
		evaluateTokensWithVariables(cachedParseTree, tokenValueMap, variables);
		addScopesForPropertyLists(variables, cachedParseTree, tokenValueMap);
		if (caseInfo.scopeAtChecks !== undefined) {
			const variable = variables.getVariableByName('x');
			const tokens = flatten(cachedParseTree.root);
			for (const checkInfo of caseInfo.scopeAtChecks) {
				const token = findToken(checkInfo.token, tokens, plogger);
				if (token !== undefined) {
					const procedure = cachedParseTree.getProcedureAtToken(token);
					const actualResult = variable.getScopesAt(token, procedure);
					const isIncluded = actualResult.length !== 0;
					if (isIncluded !== checkInfo.out) {
						plogger(`Expectation violated. out=${checkInfo.out}, is scope included=${isIncluded}`);
					}
				}
			}
		}
		const variable = variables.getVariableByName("x");
		let procedure, scopes, scope;
		const xReadToken = getTokensByType(cachedParseTree, ParseTreeTokenType.VARIABLE_READ).
			filter(t => t.val.toLowerCase() === 'x' &&
				t.parentNode !== null && t.parentNode.val === 'print')[0];
		if (xReadToken !== undefined) {
			procedure = getProcedureFromAnyTokenInProcedure(xReadToken);
			scopes = variable.getScopesAt(xReadToken, procedure);
			scope = scopes[0];
		}
		if (caseInfo.singleValue === undefined && caseInfo.hasOwnProperty('singleValue')) {
			if (xReadToken === undefined) {
				plogger('Unable to find the tokens for "print :x" from code: ' + caseInfo.code);
				return;
			}
			else if (scope !== undefined) {
				if (scope.singleValue !== undefined)
					plogger(`singleValue expected to be undefined but found scope's singleValue: ${scope.singleValue}`);
			}
		}
		else if (caseInfo.singleValue !== undefined) {
			if (variable === undefined) {
				plogger('Unable to find variable named x despite the test case defining singleValue');
				return;
			}
			if (xReadToken === undefined) {
				plogger('Unable to find the tokens for "print :x" from code: ' + caseInfo.code);
				return;
			}
			if (scopes.length !== 1) {
				plogger(`Expected 1 scope but found ${scopes.length}`);
				return;
			}
			const actualSingleValue = scope.singleValue;
			if (actualSingleValue === undefined) {
				plogger('Expected to get a singleValue but got undefined');
				return;
			}
			if (actualSingleValue.size !== caseInfo.singleValue.size)
				plogger(`size of singleValue expected to be ${caseInfo.singleValue.size} but got ${actualSingleValue.size}`);
			for (const [key, value] of actualSingleValue) {
				if (caseInfo.singleValue.get(key) !== value)
					plogger(`singleValue got different value for key ${key}.  expected ${caseInfo.singleValue.get(key)} !== ${value}`);
			}
		}
	});
};