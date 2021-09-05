import { analyzeTokenDataTypes } from
'../../../../../../modules/parsing/other-languages/python/parse-tree-analysis/variable-data-types/analyzeTokenDataTypes.js';
import { CachedParseTree } from
'../../../../../../modules/parsing/other-languages/python/parse-tree-analysis/CachedParseTree.js';
import { DataTypes } from
'../../../../../../modules/parsing/other-languages/python/data-types/DataTypes.js';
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

export function testAnalyzeTokenDataTypes(logger) {
	const cases = [
		{
			'code': 'print "hi"',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.STRING_LITERAL,
					},
					'out': 'string'
				}
			]
		},
		{
			'code': 'print []',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.LIST_LITERAL,
					},
					'out': 'list'
				}
			]
		},
		{
			'code': 'print 3',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.NUMBER_LITERAL,
					},
					'out': 'num'
				}
			]
		},
		{
			'code': 'print {}',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.DICTIONARY_LITERAL,
					},
					'out': 'dict'
				}
			]
		},
		{
			'code': 'print dict()',
			'checks': [
				{
					'token': {
						'val': 'dict',
						'type': ParseTreeTokenType.FUNCTION_CALL,
					},
					'out': 'dict'
				}
			]
		},
		{
			'code': 'print True',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.BOOLEAN_LITERAL,
					},
					'out': 'bool'
				}
			]
		},
		{
			'code': 'print """hello \nworld"""',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.LONG_STRING_LITERAL,
					},
					'out': 'string'
				}
			]
		},
		{
			'code': 'print 1 - 2',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.BINARY_OPERATOR,
					},
					'out': 'num'
				}
			]
		},
		{
			'code': 'print 1 + 2',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.BINARY_OPERATOR,
					},
					'out': 'num'
				}
			]
		},
		{
			'code': 'print 1 * 2',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.BINARY_OPERATOR,
					},
					'out': 'num'
				}
			]
		},
		{
			'code': 'print("hi" + "world")',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.BINARY_OPERATOR,
					},
					'out': 'string'
				}
			]
		},
		{
			'code': 'print("hi" * 2)',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.BINARY_OPERATOR,
					},
					'out': 'string'
				}
			]
		},
		{
			'code': 'print(2 * "hi")',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.BINARY_OPERATOR,
					},
					'out': 'string'
				}
			]
		},
		{
			'code': 'print abs([2,3,4])',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.FUNCTION_CALL,
						'val': 'abs'
					},
					'out': 'num'
				}
			]
		},
		{
			'code': `from turtle import *
print abs(pos())`,
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.FUNCTION_CALL,
						'val': 'abs'
					},
					'out': 'num'
				}
			]
		},
		{
			'code': `print abs(pos())`,
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.FUNCTION_CALL,
						'val': 'abs'
					},
					'out': 'num'
				}
			]
		},
		{
			'code': 'print pos()',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.FUNCTION_CALL,
						'val': 'pos'
					},
					'out': 'list'
				}
			]
		},
		{
			'code': `import turtle
print turtle.pos()`,
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.IDENTIFIER,
						'val': 'turtle',
						'hasParentType': ParseTreeTokenType.ARGUMENT_LIST
					},
					'out': 'list'
				}
			]
		},
		{
			'code': 'print math.sin(1)',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.FUNCTION_CALL,
						'val': 'sin'
					},
					'out': 'num'
				}
			]
		},
		{
			'code': 'print len([2,3,4])',
			'checks': [
				{
					'token': {
						'type': ParseTreeTokenType.FUNCTION_CALL,
						'val': 'len'
					},
					'out': 'num'
				}
			]
		},
		{
			'code': `x = 3
print(x)`,
			'checks': [
				{
					'token': {
						'hasParentType': ParseTreeTokenType.ARGUMENT_LIST,
						'val': 'x'
					},
					'out': 'num'
				}
			]
		},
		{
			'code': `x = []
print(x)`,
			'checks': [
				{
					'token': {
						'hasParentType': ParseTreeTokenType.ARGUMENT_LIST,
						'val': 'x'
					},
					'out': 'list'
				}
			]
		},
		{
			'code': `from turtle import *
x = pos()
print(x)`,
			'checks': [
				{
					'token': {
						'hasParentType': ParseTreeTokenType.ARGUMENT_LIST,
						'val': 'x'
					},
					'out': 'list'
				}
			]
		},
		{
			'code': `x = True
print(x)`,
			'checks': [
				{
					'token': {
						'hasParentType': ParseTreeTokenType.ARGUMENT_LIST,
						'val': 'x'
					},
					'out': 'bool'
				}
			]
		},
		{
			'code': `import colorsys
c=colorsys.hsv_to_rgb(h,1,1)
color(c)`,
			'checks': [
				{
					'token': {
						'hasParentType': ParseTreeTokenType.ARGUMENT_LIST,
						'val': 'c'
					},
					'out': 'list'
				}
			]
		},
		{
			'code': `import colorsys
h=3
c=colorsys.hsv_to_rgb(h,1,1)
color(c)
print(h)`,
			'checks': [
				{
					'token': {
						'hasParentType': ParseTreeTokenType.ARGUMENT_LIST,
						'val': 'c'
					},
					'out': 'list'
				},
				{
					'token': {
						'hasParentType': ParseTreeTokenType.ARGUMENT_LIST,
						'hasGrandParentVal': 'print',
						'val': 'h'
					},
					'out': 'num'
				}
			]
		},
		{
			'code': `for x in range(4):
	print(x)`,
			'checks': [
				{
					'token': {
						'hasParentType': ParseTreeTokenType.ARGUMENT_LIST,
						'val': 'x'
					},
					'out': 'num'
				},
			]
		},
		{
			'code': `x = 0
while x < 3:
	print(x)
	x += 1`,
			'checks': [
				{
					'token': {
						'hasParentType': ParseTreeTokenType.BINARY_OPERATOR,
						'hasParentVal': '<',
						'val': 'x'
					},
					'out': 'num'
				},
				{
					'token': {
						'hasParentType': ParseTreeTokenType.ASSIGNMENT_OPERATOR,
						'hasParentVal': '+=',
						'val': 'x'
					},
					'out': 'num'
				},
				{
					'token': {
						'hasParentType': ParseTreeTokenType.ARGUMENT_LIST,
						'val': 'x'
					},
					'out': 'num'
				}
			]
		},
		{
			'code': `import turtle
x = turtle.Screen()
print(x)`,
			'checks': [
				{
					'token': {
						'hasParentType': ParseTreeTokenType.ARGUMENT_LIST,
						'val': 'x'
					},
					'out': 'classInstance(className=turtle.Screen)'
				}
			]
		}
	];
	cases.forEach(function(caseInfo, index) {
		const plogger = prefixWrapper(`Case ${index}, code=${caseInfo.code}`, logger);
		const cachedParseTree = new CachedParseTree(parse(caseInfo.code).root);
		caseInfo.checks.forEach(function(checkInfo, checkIndex) {
			const clogger = prefixWrapper(`Check ${checkIndex}`, plogger);
			const tokens = flatten(cachedParseTree.root);
			const token = findToken(checkInfo.token, tokens, clogger);
			if (token === undefined)
				return;
			const types = analyzeTokenDataTypes(cachedParseTree, cachedParseTree.getTokenValues()).get(token);
			if (types === undefined)
				clogger(`Did not expect undefined types but found it`);
			else {
				const typesStr = DataTypes.stringify(types);
				if (typesStr !== checkInfo.out) {
					clogger(`Expected ${checkInfo.out} but found ${typesStr}`);
				}
			}
		});
	});
};