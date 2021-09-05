import { assertEquals } from
'../../../../helpers/assertEquals.js';
import { Command } from
'../../../../../modules/parsing/Command.js';
import { DataTypes } from
'../../../../../modules/parsing/data-types/DataTypes.js';
import { conditionalExecution, constrainTypesByToken, definitelyHaltOrAssign,
getDescendentsDefinitelyExecuting, getRequiredTypesForVariableAtToken, mightCallHaltOrAssign,
mightHaltOrAssign, mightNotExecuteChild } from
'../../../../../modules/parsing/parse-tree-analysis/variable-data-types/variable-assignment-scopes/getRequiredTypesForVariableAtToken.js';
import { findToken } from
'../../../../helpers/findToken.js';
import { flatten } from
'../../../../../modules/parsing/generic-parsing-utilities/flatten.js';
import { getMockTokenTypesMap } from
'./getMockTokenTypesMap.js';
import { LogoParser } from
'../../../../../modules/parsing/LogoParser.js';
import { ParseTreeTokenType } from
'../../../../../modules/parsing/ParseTreeTokenType.js';
import { prefixWrapper } from
'../../../../helpers/prefixWrapper.js';
import { testInOutPairs } from
'../../../../helpers/testInOutPairs.js';
import { TestParseLogger } from
'../../../../helpers/TestParseLogger.js';
import { wrapAndCall } from
'../../../../helpers/wrapAndCall.js';
await LogoParser.asyncInit();

function testConditionalExecution(logger) {
	if (!conditionalExecution instanceof Map)
		logger(`conditionalExecution should be a Map but found ${conditionalExecution}`);
	else {
		for (const [primaryName, childIndexes] of conditionalExecution) {
			if (typeof primaryName !== 'string')
				logger(`primaryName(the Map keys) must be a string but found ${primaryName}`);
			else {
				const info = Command.getCommandInfo(primaryName);
				if (info === undefined)
					logger(`Unable to find Command info for primaryName ${primaryName}.`);
				else if (info.primaryName !== primaryName)
					logger(`Command information for ${primaryName} has a different primaryName(${info.primaryName}).  They must exactly(case-sensitive) match.`);
				if (!(childIndexes instanceof Array))
					logger(`childIndexes must be an Array but found ${childIndexes} for primaryName ${primaryName}`);
				else {
					const plogger = prefixWrapper(`primaryName ${primaryName}`, logger);
					for (const childIndex of childIndexes) {
						if (!Number.isInteger(childIndex))
							plogger(`Every child index must be an integer but fond ${childIndex}`);
						else if (childIndex < 0)
							plogger(`Every child index must be at least 0 but fond ${childIndex}`);
					}
				}
			}
		}
	}
}

function testConstrainTypesByToken(logger) {
	const cases = [
		{'code': 'penDown',
			'inTypes': 'alphacolor|bool|list|num|plist|string',
			'outTypes': 'alphacolor|bool|list|num|plist|string'
		},
		{'code': 'forward :y',
			// We're testing with a variableName x so
			// the code should not change the resulting types.
			'inTypes': 'alphacolor|bool|list|num|plist|string',
			'outTypes': 'alphacolor|bool|list|num|plist|string'
		},
		{'code': 'print :x',
			'inTypes': 'alphacolor|bool|list|num|plist|string',
			'outTypes': 'alphacolor|bool|list|num|plist|string'
		},
		{'code': 'forward :x',
			'inTypes': 'alphacolor|bool|list|num|plist|string',
			'outTypes': 'num(finite)'
		},
		{'code': 'jumpTo :x',
			'inTypes': 'alphacolor|bool|list|num|plist|string',
			'outTypes': 'list<num(finite)>(minlen=2)'
		},
		{'code': `print :x < 0.5`, 'inTypes': 'alphacolor|list|num|string',
		'tokenTypes': [
				{
					'token': {'val': 0.5},
					'types': 'num(min=0.5)'
				}
			],
			'outTypes': 'num' 
		},
		{'code': `if :x < 0.5 [
]`, 'inTypes': 'alphacolor|list|num|string',
			'tokenTypes': [
				{
					'token': {'val': 0.5},
					'types': 'num(min=0.5)'
				}
			],
			'outTypes': 'num' // comparing with 0.5 
		},
		{'code': `if randomRatio < 0.5 [
	forward :x
]`, 'inTypes': 'alphacolor|list|num|string',
	'outTypes': 'alphacolor|list|num|string'
		}
	];
	cases.forEach(function(caseInfo, index) {
		const plogger = prefixWrapper(`Case ${index}, code=${caseInfo.code}`, logger);
		const code = caseInfo.code;
		const parseLogger = new TestParseLogger(logger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		if (tree !== undefined) {
			if (tree.children.length !== 1)
				plogger(`Test case code is invalid.  1 child token expected of root but found ${tree.children.length}`);
			else {
				const inTypes = new DataTypes(caseInfo.inTypes);
				const token = tree.children[0];
				const variableName = 'x';
				const mightBeGlobal = true;
				const tokenTypesMap = getMockTokenTypesMap(tree, caseInfo.tokenTypes, plogger);
				constrainTypesByToken(variableName, token, inTypes, mightBeGlobal, tokenTypesMap);
				const resultTypesString = DataTypes.stringify(inTypes);
				assertEquals(caseInfo.outTypes, resultTypesString, plogger);
			}
		}
	});
}

function wrappedDefinitelyHaltOrAssign(logger) {
	return function(code) {
		const parseLogger = new TestParseLogger(logger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		if (tree !== undefined) {
			const children = tree.children;
			const mightBeGlobal = true;
			const token = children[0];
			if (token === undefined)
				logger(`The parse tree for code ${code} must have a child to test with.`);
			else {
				const result = definitelyHaltOrAssign('x', token, mightBeGlobal);
				return result;
			}
		}
	};
}
function testDefinitelyHaltOrAssign(logger) {
	const cases = [
		{'in': 'forward :x', 'out': false},
		{'in': 'print :x', 'out': false},
		{'in': 'make "y 4', 'out': false},
		{'in': 'if randomRatio < 0.5 [ stop ]', 'out': false},
		{'in': 'if randomRatio < 0.5 [ output 3 ]', 'out': false},
		{'in': 'if randomRatio < 0.5 [ make "x 3 ]', 'out': false},
		{'in': 'output :x', 'out': true},
		{'in': 'stop', 'out': true},
		{'in': 'make "x 4', 'out': true},
		{'in': 'localmake "x 4', 'out': true}
	];
	testInOutPairs(cases, wrappedDefinitelyHaltOrAssign(logger), logger);
}

function wrappedGetRequiredTypesForVariableAtToken(logger) {
	return function(inputsInfo) {
		const code = inputsInfo.code;
		const parseLogger = new TestParseLogger(logger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		if (tree !== undefined) {
			const startToken = tree.children[0];
			const mightBeGlobal = true;
			const tokenTypesMap = getMockTokenTypesMap(tree, inputsInfo.tokenTypes, logger);
			const tokenValuesMap = new Map();
			const result = getRequiredTypesForVariableAtToken('x', startToken, mightBeGlobal,
				tokenTypesMap, tokenValuesMap);
			return DataTypes.stringify(result);
		}
	};
}

function testGeneral(logger) {
	const cases = [
		{'in': {'code': `forward :x`}, 'out': 'num(finite)'},
		{'in': {'code': `penDown
		forward :x`}, 'out': 'num(finite)'},
		{'in': {'code': `print sin :x`}, 'out': 'num'},
		{'in': {'code': `jumpTo :x`}, 'out': 'list<num(finite)>(minlen=2)'},
		{'in': {'code': `jumpTo :x
if randomRatio < 0.5 [
	print :x
		]`}, 'out': 'list<num(finite)>(minlen=2)'},
		{'in': {'code': `if :x = true [
	print :x
]
		jumpTo :x`}, 'out': ''
		},
		{'in': {'code': `if :x = true [
	stop
]
jumpTo :x`,
				'tokenTypes': [
					{
						'token': {'val': true},
						'types': 'bool'
					}
			]},
			'out': 'bool|list<num(finite)>(minlen=2)'
		},
		{'in': {'code': `if :x = true [
	output 3
]
jumpTo :x`,
				'tokenTypes': [
					{
						'token': {'val': true},
						'types': 'bool'
					}
			]},
			'out': 'bool|list<num(finite)>(minlen=2)'},
		{'in': {'code': `if :x = true [
	make "x 10
]
jumpTo :x`,
				'tokenTypes': [
					{
						'token': {'val': true},
						'types': 'bool'
					}
			]},
			'out': 'bool|list<num(finite)>(minlen=2)'},
		{'in': {'code': `jumpTo :x
if :x = true [
	stop
]`, 			'tokenTypes': [
				{
					'token': {'val': true},
					'types': 'bool'
				}
		]},
			'out': 'list<num(finite)>(minlen=2)'},
		{'in': {'code': `make "x "hi`}, 'out': 'alphacolor|bool|easing|gradient|list|num|plist|string|transparent'},
		{'in': {'code': `make "x "hi
		forward :x`}, 'out': 'alphacolor|bool|easing|gradient|list|num|plist|string|transparent'},
		{'in': {'code': `to p
	forward :x ; should not affect types for x because the procedure won't execute.
		end`}, 'out': 'alphacolor|bool|easing|gradient|list|num|plist|string|transparent'},
		{'in': {'code': `assert :x`}, 'out': 'bool'},
		{'in': {'code': `assert number? :x`}, 'out': 'num'},
		{'in': {'code': `assert integer? :x`}, 'out': 'int'},
		{'in': {'code': `assert list? :x`}, 'out': 'list'},
	];
	testInOutPairs(cases, wrappedGetRequiredTypesForVariableAtToken(logger), logger);
}

function wrappedGetDescendentsDefinitelyExecuting(logger) {
	const mightBeGlobal = true;
	return function(code) {
		const parseLogger = new TestParseLogger(logger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		if (tree !== undefined) {
			const interestingTokens = new Set();
			getDescendentsDefinitelyExecuting('x', tree, interestingTokens, mightBeGlobal);
			return interestingTokens.size;
		}
	};
}

function testGetDescendentsDefinitelyExecuting(logger) {
	const cases = [
		{'in': '', 'out': 0},
		{'in': `forward :y`, 'out': 0},
			// this would be interesting for variable y but not x.
		{'in': `queue2 "y 3`, 'out': 0},
		{'in': `forward :x`, 'out': 1},
		{'in': `forward :x penup backward :x`, 'out': 2},
		{'in': `jumpTo :x`, 'out': 1},
		{'in': `queue2 "x 3`, 'out': 1},
		{'in': `queue "x 3`, 'out': 1},
		{'in': `if randomRatio < 0.5 [queue "x 3 ]`, 'out': 0
			// The queue "x 3 might not execute so that doesn't count.
		},
		{'in': `forward :x ; this :x part counts.
if randomRatio < 0.5 [queue "x 3 ]`, 'out': 1
	// The queue "x 3 might not execute so that doesn't count.
},
	];
	testInOutPairs(cases, wrappedGetDescendentsDefinitelyExecuting(logger), logger);
}

function wrappedMightCallHaltOrAssign(logger) {
	return function(code) {
		const parseLogger = new TestParseLogger(logger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		if (tree !== undefined) {
			const mightBeGlobal = true;
			const token = tree.children[0];
			if (token === undefined || token.type !== ParseTreeTokenType.PARAMETERIZED_GROUP)
				logger(`The parse tree for code ${code} does not contain a PARAMETERIZED_GROUP token as first child.  token = ${token}`);
			else {
				const result = mightCallHaltOrAssign('x', mightBeGlobal)(token);
				return result;
			}
		}
	};
}

function testMightCallHaltOrAssign(logger) {
	const cases = [
		{'in': `print :x`, 'out': false},
		{'in': `if randomRatio < 0.5 [
]`, 'out': false},
		{'in': `while randomRatio < 0.5 [
]`, 'out': false},
		{'in': `make "x 3`, 'out': true},
		{'in': `localmake "x 3`, 'out': true},
		{'in': `stop`, 'out': true},
		{'in': `output 3`, 'out': true},
		{'in': `MAKE "X 3`, 'out': true},
		{'in': `LOCALMAKE "X 3`, 'out': true},
		{'in': `STOP`, 'out': true},
		{'in': `OUTPUT 3`, 'out': true},
	];
	testInOutPairs(cases, wrappedMightCallHaltOrAssign(logger), logger);
}

function wrappedMightHaltOrAssign(logger) {
	return function(code) {
		const parseLogger = new TestParseLogger(logger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		if (tree !== undefined) {
			const mightBeGlobal = true;
			const token = tree.children[0];
			const result = mightHaltOrAssign('x', token, mightBeGlobal);
			return result;
		}
	};
}

function testMightHaltOrAssign(logger) {
	const cases = [
		{'in': `forward :x`, 'out': false},
		{'in': `print :x`, 'out': false},
		{'in': `if randomRatio < 0.5 [
	print :x
]`, 'out': false},
		{'in': `while randomRatio < 0.5 [
	print :x
]`, 'out': false},
		{'in': `while randomRatio < 0.5 [
	make "y 3
]`, 'out': false
		// out should be false because the code assigns to y but not x.
	},
		{'in': `stop`, 'out': true},
		{'in': `output 3`, 'out': true},
		{'in': `if randomRatio < 0.5 [
	stop
]`, 'out': true},
		{'in': `while randomRatio < 0.5 [
	stop
]`, 'out': true},
		{'in': `while randomRatio < 0.5 [
	make "x 3
]`, 'out': true},
	];
	testInOutPairs(cases, wrappedMightHaltOrAssign(logger), logger);
}

function testMightNotExecuteChild(logger) {
	const cases = [
		{'code': '100',
			'child': {
				'val': 100
			},
			'out': false
		},
		{'code': 'forward 100',
			'child': {
				'val': 100
			},
			'out': false
		},
		{'code': 'forever []',
			'child': {
				'type': ParseTreeTokenType.LIST
			},
			'out': false
		},
		{'code': 'if randomRatio < 0.4 []',
			'child': {
				'type': ParseTreeTokenType.LIST
			},
			'out': true
		},
		{'code': 'while randomRatio < 0.4 []',
			'child': {
				'type': ParseTreeTokenType.LIST
			},
			'out': true
		},
		{'code': 'until randomRatio < 0.4 []',
			'child': {
				'type': ParseTreeTokenType.LIST
			},
			'out': true
		},
		{'code': `do.while [
] randomRatio < 0.4`,
			'child': {
				'type': ParseTreeTokenType.LIST
			},
			'out': false
		}
	];
	cases.forEach(function(caseInfo, index) {
		const plogger = prefixWrapper(`Case ${caseInfo.code}, index=${index}`, logger);
		const parseLogger = new TestParseLogger(plogger, caseInfo.code);
		const tree = LogoParser.getParseTree(caseInfo.code, parseLogger);
		if (tree !== undefined) {
			const tokens = flatten(tree);
			const child = findToken(caseInfo.child, tokens, plogger);
			const result = mightNotExecuteChild(child);
			assertEquals(result, caseInfo.out, plogger);
		}
	});
}

export function testGetRequiredTypesForVariableAtToken(logger) {
	wrapAndCall([
		testConditionalExecution,
		testConstrainTypesByToken,
		testDefinitelyHaltOrAssign,
		testGeneral,
		testGetDescendentsDefinitelyExecuting,
		testMightCallHaltOrAssign,
		testMightHaltOrAssign,
		testMightNotExecuteChild
	], logger);
};