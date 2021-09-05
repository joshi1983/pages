import { assertEquals } from
'../../../../../helpers/assertEquals.js';
import { CachedParseTree } from
'../../../../../../modules/parsing/other-languages/python/parse-tree-analysis/CachedParseTree.js';
import { DeepEquality } from
'../../../../../../modules/DeepEquality.js';
import { evaluateTokensBasic } from
'../../../../../../modules/parsing/other-languages/python/parse-tree-analysis/variable-data-types/evaluateTokensBasic.js';
import { findToken } from
'../../../../../helpers/findToken.js';
import { flatten } from
'../../../../../../modules/parsing/generic-parsing-utilities/flatten.js';
import { parse } from
'../../../../../../modules/parsing/other-languages/python/parsing/parse.js';
import { ParseTreeTokenType } from
'../../../../../../modules/parsing/other-languages/python/ParseTreeTokenType.js';
import { prefixWrapper } from
'../../../../../helpers/prefixWrapper.js';

export function testEvaluateTokensBasic(logger) {
	const cases = [
	{
		'code': 'print 3',
		'checks': [
			{
				'token': {
					'type': ParseTreeTokenType.NUMBER_LITERAL
				},
				'out': 3
			}
		]
	},
	{
		'code': 'print True',
		'checks': [
			{
				'token': {
					'type': ParseTreeTokenType.BOOLEAN_LITERAL
				},
				'out': true
			}
		]
	},
	{
		'code': 'print False',
		'checks': [
			{
				'token': {
					'type': ParseTreeTokenType.BOOLEAN_LITERAL
				},
				'out': false
			}
		]
	},
	{
		'code': 'print None',
		'checks': [
			{
				'token': {
					'type': ParseTreeTokenType.NONE
				},
				'out': null
			}
		]
	},
	{
		'code': 'print(1+2)',
		'checks': [
			{
				'token': {
					'type': ParseTreeTokenType.BINARY_OPERATOR
				},
				'out': 3
			}
		]
	},
	{
		'code': 'print(2*3)',
		'checks': [
			{
				'token': {
					'type': ParseTreeTokenType.BINARY_OPERATOR
				},
				'out': 6
			}
		]
	},
	{
		'code': 'print(2*"hi")',
		'checks': [
			{
				'token': {
					'type': ParseTreeTokenType.BINARY_OPERATOR
				},
				'out': 'hihi'
			}
		]
	},
	{
		'code': 'print("hi"*2)',
		'checks': [
			{
				'token': {
					'type': ParseTreeTokenType.BINARY_OPERATOR
				},
				'out': 'hihi'
			}
		]
	},
	{
		'code': 'print(3/2)',
		'checks': [
			{
				'token': {
					'type': ParseTreeTokenType.BINARY_OPERATOR
				},
				'out': 1.5
			}
		]
	},
	{
		'code': 'print(3//2)',
		'checks': [
			{
				'token': {
					'type': ParseTreeTokenType.BINARY_OPERATOR
				},
				'out': 1
			}
		]
	},
	{
		'code': 'print(3-1)',
		'checks': [
			{
				'token': {
					'type': ParseTreeTokenType.BINARY_OPERATOR
				},
				'out': 2
			}
		]
	},
	{
		'code': 'print []',
		'checks': [
			{
				'token': {
					'type': ParseTreeTokenType.LIST_LITERAL
				},
				'out': []
			}
		]
	},
	{
		'code': 'print len([])',
		'checks': [
			{
				'token': {
					'val': 'len'
				},
				'out': 0
			}
		]
	},
	{
		'code': 'print len([7,8,9])',
		'checks': [
			{
				'token': {
					'val': 'len'
				},
				'out': 3
			}
		]
	},
	{
		'code': `import math
print math.e
print math.pi`,
		'checks': [
			{
				'token': {
					'val': 'math',
					'hasChildType': ParseTreeTokenType.DOT,
					'hasGrandChildVal': 'e'
				},
				'out': 2.718281828459045
			},
			{
				'token': {
					'val': 'math',
					'hasChildType': ParseTreeTokenType.DOT,
					'hasGrandChildVal': 'pi'
				},
				'out': 3.141592653589793
			}
		]
	}
	];
	cases.forEach(function(caseInfo, index) {
		const plogger = prefixWrapper(`Case ${index}, code=${caseInfo.code}`, logger);
		const parseResult = new CachedParseTree(parse(caseInfo.code).root);
		caseInfo.checks.forEach(function(checkInfo, checkIndex) {
			const clogger = prefixWrapper(`Check ${checkIndex}`, plogger);
			const tokens = flatten(parseResult.root);
			const token = findToken(checkInfo.token, tokens, clogger);
			if (token === undefined)
				return;
			const value = evaluateTokensBasic(parseResult).get(token);
			if (value === undefined)
				clogger(`Did not expect undefined types but found it`);
			else if (!DeepEquality.equals(checkInfo.out, value)) {
				assertEquals(checkInfo.out, value, clogger);
			}
		});
	});
};