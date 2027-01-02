import { assertEquals } from
'../../../helpers/assertEquals.js';
import { CachedParseTree } from
'../../../../modules/parsing/parse-tree-analysis/CachedParseTree.js';
import { DataTypes } from
'../../../../modules/parsing/data-types/DataTypes.js';
import { findToken } from
'../../../helpers/findToken.js';
import { flatten } from
'../../../../modules/parsing/generic-parsing-utilities/flatten.js';
import { getProceduresMap } from
'../../../../modules/parsing/parse-tree-analysis/getProceduresMap.js';
import { getTokenEqualitiesFromCachedParseTree } from
'../../../../modules/parsing/parse-tree-analysis/variable-data-types/token-evaluation/getTokenEqualitiesFromCachedParseTree.js';
import { LogoParser } from
'../../../../modules/parsing/LogoParser.js';
import { ParseTreeTokenType } from
'../../../../modules/parsing/ParseTreeTokenType.js';
import { prefixWrapper } from
'../../../helpers/prefixWrapper.js';
import { simulateExecution } from
'../../../../modules/parsing/parse-tree-analysis/variable-data-types/simulateExecution.js';
import { TestParseLogger } from '../../../helpers/TestParseLogger.js';
await DataTypes.asyncInit();
await LogoParser.asyncInit();

export function testSimulateExecution(logger) {
	const cases = [
		{'code': `print 1`,
		'tokenEqualities': [],
		'tokenChecks': [
			{
				'token': {'val': 1},
				'value': 1, 'types': 'int(max=1,min=1)'
			}
		]},
		{'code': `to p
	print 1
end`,
		'tokenEqualities': [],
		'tokenChecks': [
			{
				'token': {'val': 1},
				'value': 1, 'types': 'int(max=1,min=1)'
			}
		]},
		{'code': `print 1+2`,
		'tokenChecks': [
			{
				'token': {'val': 1},
				'value': 1, 'types': 'int(max=1,min=1)'
			},
			{
				'token': {'val': 2},
				'value': 2, 'types': 'int(max=2,min=2)'
			},
			{
				'token': {'val': '+'},
				'value': 3, 'types': 'int(max=3,min=3)'
			}
		]},
		{'code': `make "x 3
print :x`, 'tokenChecks': [
			{
				'token': {'val': 'x', 'type': ParseTreeTokenType.VARIABLE_READ},
				'value': 3, 'types': 'int(max=3,min=3)'
			}
		]},
		{'code': `make "x 3
print :x+10`, 'tokenChecks': [
			{
				'token': {'val': 'x', 'type': ParseTreeTokenType.VARIABLE_READ},
				'value': 3, 'types': 'int(max=3,min=3)'
			},
			{
				'token': {'val': '+'},
				'value': 13, 'types': 'int(max=13,min=13)'
			}
		]},
		{'code': `make "x 3
make "y 10
print :x+:y`, 'tokenChecks': [
			{
				'token': {'val': 'x', 'type': ParseTreeTokenType.VARIABLE_READ},
				'value': 3, 'types': 'int(max=3,min=3)'
			},
			{
				'token': {'val': 'y', 'type': ParseTreeTokenType.VARIABLE_READ},
				'value': 10, 'types': 'int(max=10,min=10)'
			},
			{
				'token': {'val': '+'},
				'value': 13, 'types': 'int(max=13,min=13)'
			}
		]},
		{'code': `to p
make "x 3
make "y 10
print :x+:y
end`, 'tokenChecks': [
			{
				'token': {'val': 3},
				'value': 3, 'types': 'int(max=3,min=3)'
			},
			{
				'token': {'val': 10},
				'value': 10, 'types': 'int(max=10,min=10)'
			},
			{
				'token': {'val': 'x', 'type': ParseTreeTokenType.VARIABLE_READ},
				'value': 3, 'types': 'int(max=3,min=3)'
			},
			{
				'token': {'val': 'y', 'type': ParseTreeTokenType.VARIABLE_READ},
				'value': 10, 'types': 'int(max=10,min=10)'
			},
			{
				'token': {'val': '+'},
				'value': 13, 'types': 'int(max=13,min=13)'
			}
		]},
		{'code': `to p
localmake "x 3
localmake "y 10
print :x+:y
end`, 'tokenChecks': [
			{
				'token': {'val': 3},
				'value': 3, 'types': 'int(max=3,min=3)'
			},
			{
				'token': {'val': 10},
				'value': 10, 'types': 'int(max=10,min=10)'
			},
			{
				'token': {'val': 'x', 'type': ParseTreeTokenType.VARIABLE_READ},
				'value': 3, 'types': 'int(max=3,min=3)'
			},
			{
				'token': {'val': 'y', 'type': ParseTreeTokenType.VARIABLE_READ},
				'value': 10, 'types': 'int(max=10,min=10)'
			},
			{
				'token': {'val': '+'},
				'value': 13, 'types': 'int(max=13,min=13)'
			}
		]},
		{'code': `for ["x 0 4] [ print :x]`, 'tokenChecks': [
			{
				'token': {'val': 'x', 'type': ParseTreeTokenType.VARIABLE_READ},
				'value': undefined, 'types': 'int(max=4,min=0)'
			}
		]},
		{'code': `print ifelse randomRatio < 0.5 1 2`, 'tokenChecks': [
			{
				'token': {'val': 'ifelse'},
				'value': undefined, 'types': 'int(max=2,min=1)'
			}
		]},
		{'code': `repeat 3 [ print repcount ]`, 'tokenChecks': [
			{
				'token': {'val': 'repcount'},
				'value': undefined, 'types': 'int(max=3,min=1)'
			}
		]}
	];
	cases.forEach(function(caseInfo, index) {
		const plogger = prefixWrapper(`Case ${index}, code=${caseInfo.code}`, logger);
		const parseLogger = new TestParseLogger(plogger, caseInfo.code);
		const tree = LogoParser.getParseTree(caseInfo.code, parseLogger);
		if (tree === undefined)
			return;

		const tokens = flatten(tree);
		let tokenEqualities = new Map();
		if (caseInfo.tokenEqualities === undefined) {
			const proceduresMap = getProceduresMap(tree, new Map());
			const initialVariablesMap = new Map();
			const cachedParseTree = new CachedParseTree(tree, proceduresMap, initialVariablesMap);
			tokenEqualities = getTokenEqualitiesFromCachedParseTree(cachedParseTree);
		}
		else {
			caseInfo.tokenEqualities.forEach(
			function(tokenEqualityInfo, teIndex) {
				const teLogger = prefixWrapper(`token equality index ${teIndex}`, plogger);
				const token = findToken(
					tokenEqualityInfo.token,
					tokens, teLogger
				);
				if (token === undefined)
					return;

				if (tokenEqualities.has(token)) {
					teLogger(`Already set equalities for token`);
					return;
				}
				const toTokens = new Set();
				for (const toTokenInfo of tokenEqualityInfo) {
					const toToken = findToken(
						toTokenInfo,
						tokens, teLogger
					);
					if (toToken === undefined)
						return;
					toTokens.add(toToken);
				}
				tokenEqualities.set(token, toTokens);
			});
		}
		const [tokenValues, tokenTypes] = simulateExecution(tree, tokenEqualities);
		caseInfo.tokenChecks.forEach(function(tokenCheckInfo, cIndex) {
			const clogger = prefixWrapper(`token check ${cIndex}`, plogger);
			const token = findToken(tokenCheckInfo.token, tokens, clogger);
			if (token !== undefined) {
				const value = tokenValues.get(token);
				let types = tokenTypes.get(token);
				assertEquals(tokenCheckInfo.value, value, clogger);
				if (types instanceof DataTypes)
					types = DataTypes.stringify(types);
				assertEquals(tokenCheckInfo.types, types, clogger);
			}
		});
	});
};