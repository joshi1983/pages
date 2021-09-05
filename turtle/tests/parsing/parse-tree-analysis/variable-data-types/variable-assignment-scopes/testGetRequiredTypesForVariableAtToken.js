import { assertEquals } from
'../../../../helpers/assertEquals.js';
import { Command } from
'../../../../../modules/parsing/Command.js';
import { DataTypes } from
'../../../../../modules/parsing/data-types/DataTypes.js';
import { findToken } from
'../../../../helpers/findToken.js';
import { flatten } from
'../../../../../modules/parsing/generic-parsing-utilities/flatten.js';
import { getMockTokenTypesMap } from
'./getMockTokenTypesMap.js';
import { getMockTokenValuesMap } from
'./getMockTokenValuesMap.js';
import { conditionalExecution, constrainTypesByToken, definitelyHaltOrAssign,
getDescendentsDefinitelyExecuting, haltingCommandNames, getRequiredTypesForVariableAtToken,
mightCallHaltOrAssign, mightHaltOrAssign, mightNotExecuteChild, primaryNameToChildIndexes } from
'../../../../../modules/parsing/parse-tree-analysis/variable-data-types/variable-assignment-scopes/getRequiredTypesForVariableAtToken.js';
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
		{'code': '(invoke :x)',
			'inTypes': 'string',
			'outTypes': 'cproc:0'
		},
		{'code': 'break',
			'inTypes': 'alphacolor|bool|list|num|plist|string',
			'outTypes': 'alphacolor|bool|list|num|plist|string'
		},
		{'code': 'stop',
			'inTypes': 'alphacolor|bool|list|num|plist|string',
			'outTypes': 'alphacolor|bool|list|num|plist|string'
		},
		{'code': 'output 3',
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
		{'code': `if equal? :x "hi [
		print :x
	]`,
			'inTypes': 'alphacolor|bool|list|num|plist|string|transparent',
			'outTypes': 'alphacolor|bool|list|num|plist|string|transparent'
		},
		{'code': `if :x = 3 [
	forward :x
]`,
			'inTypes': 'alphacolor|bool|list|num|plist|string|transparent',
			'outTypes': 'alphacolor|bool|list|num|plist|string|transparent'
			// nothing will happen if :x is not the integer 3.
			// nothing is not an error, though.
			// The requiredTypes should represent all types that can be in :x without causing an error.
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
			'tokenValues': [
				{
					'token': {'val': 0.5},
					'value': 0.5
				}
			],
			'outTypes': 'num' // comparing with 0.5 
		},
		{'code': `if randomRatio < 0.5 [
	forward :x
]`, 'inTypes': 'alphacolor|list|num|string',
	'outTypes': 'alphacolor|list|num|string'
		},
		{'code': 'for ["x 0 10] []',
			'tokenTypes': [
				{
					'token': {'val': 0},
					'types': 'int(min=0)'
				},
				{
					'token': {'val': 10},
					'types': 'int(min=10)'
				}
			],
			'tokenValues': [
				{
					'token': {'val': 10},
					'value': 10
				}
			],
			'inTypes': 'alphacolor|bool|list|num|plist|string',
			'outTypes': 'alphacolor|bool|list|num|plist|string'
			// The for-loop assigns new values to x.
			// It does not constrain the types x represents before assigning.
			// This is similar to the effect of make "x 4
		},
		{'code': 'for ["i :x 10] []',
			'tokenTypes': [
			],
			'tokenValues': [
			],
			'inTypes': 'alphacolor|bool|list|num|plist|string',
			'outTypes': 'num'
			// The initial value in a for-loop must be a number.
		},
		{'code': 'for ["i 0 :x] []',
			'tokenTypes': [
			],
			'tokenValues': [
			],
			'inTypes': 'alphacolor|bool|list|num|plist|string',
			'outTypes': 'num'
			// The final value in a for-loop must be a number.
		},
		{'code': 'for ["i 0 10 :x] []',
			'tokenTypes': [
			],
			'tokenValues': [
			],
			'inTypes': 'alphacolor|bool|list|num|plist|string',
			'outTypes': 'num'
			// The increment/decrement step value in a for-loop must be a number.
		},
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
				const tokenValuesMap = getMockTokenValuesMap(tree, caseInfo.tokenValues, plogger);
				constrainTypesByToken(variableName, token, inTypes, mightBeGlobal, tokenTypesMap, tokenValuesMap);
				const resultTypesString = DataTypes.stringify(inTypes);
				assertEquals(caseInfo.outTypes, resultTypesString, plogger);
			}
		}
	});
}

function wrappedDefinitelyHaltOrAssign(logger) {
	return function(caseInputs) {
		const code = caseInputs.code;
		const parseLogger = new TestParseLogger(logger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		if (tree !== undefined) {
			const children = tree.children;
			const mightBeGlobal = true;
			const tokenValuesMap = getMockTokenValuesMap(tree, caseInputs.tokenValues, logger);
			const token = children[0];
			if (token === undefined)
				logger(`The parse tree for code ${code} must have a child to test with.`);
			else {
				const result = definitelyHaltOrAssign('x', token, mightBeGlobal, tokenValuesMap);
				return result;
			}
		}
	};
}
function testDefinitelyHaltOrAssign(logger) {
	const cases = [
		{'in': {'code': 'forward :x'}, 'out': false},
		{'in': {'code': 'print :x'}, 'out': false},
		{'in': {'code': 'make "y 4'}, 'out': false},
		{'in': {'code': 'if randomRatio < 0.5 [ stop ]'}, 'out': false},
		{'in': {'code': 'if randomRatio < 0.5 [ output 3 ]'}, 'out': false},
		{'in': {'code': 'if randomRatio < 0.5 [ make "x 3 ]'}, 'out': false},
		{'in': {'code': 'if true [ make "x 3 ]',
				'tokenValues': [
					{'token': {'val': true}, 'value': true}
				]
			}, 'out': true},
		{'in': {'code': 'for ["i 0 10] [ stop ]',
			'tokenValues': [
				{'token': {'val': 0}, 'value': 0},
				{'token': {'val': 10}, 'value': 10}
			]
		}, 'out': true // true because the stop definitely runs.
		},
		{'in': {'code': 'for ["x 0 10] [ ]',
			'tokenValues': [
				{'token': {'val': 0}, 'value': 0},
				{'token': {'val': 10}, 'value': 10}
			]
		}, 'out': true // true because x is assigned a new value.
		},
		{'in': {'code': 'repeat 2 [ stop ]',
			'tokenValues': [
				{'token': {'val': 2}, 'value': 2}
			]},
			'out': true},
		{'in': {'code': 'output :x'}, 'out': true},
		{'in': {'code': 'stop'}, 'out': true},
		{'in': {'code': 'break'}, 'out': true},
		{'in': {'code': 'make "x 4'}, 'out': true},
		{'in': {'code': 'localmake "x 4'}, 'out': true}
	];
	testInOutPairs(cases, wrappedDefinitelyHaltOrAssign(logger), logger, {
		'stringifyIn': function(inVal) {
			return 'code=' + inVal.code;
		}
	});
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
		{'in': {'code': `print -:x`}, 'out': 'num'},
		{'in': {'code': `(invoke :x)`}, 'out': 'cproc:0'},
		{'in': {'code': `(invoke :x 3)`}, 'out': 'cproc:1'},
		{'in': {'code': `penDown
		forward :x`}, 'out': 'num(finite)'},
		{'in': {'code': `print sin :x`}, 'out': 'num(finite)'},
		{'in': {'code': `jumpTo :x`}, 'out': 'list<num(finite)>(minlen=2)'},
		{'in': {'code': `if :x = 3 [
	forward :x
]`}, 'out': 'alphacolor|bool|easing|gradient|list|num|plist|string|transparent'
			// nothing will happen if :x is not the integer 3.
			// nothing is not an error, though.
			// The requiredTypes should represent all types that can be in :x without causing an error.
		},
		{'in': {'code': `jumpTo :x
if randomRatio < 0.5 [
	print :x
		]`}, 'out': 'list<num(finite)>(minlen=2)'},
		{'in': {'code': `if :x = true [
	print :x
]
		jumpTo :x`,
			'tokenTypes': [
				{'token': {'val': true}, 'types': 'bool'}
			]
		}, 'out': 'list<num(finite)>(minlen=2)'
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
		{'in': {'code': `break
		forward :x`}, 'out': 'alphacolor|bool|easing|gradient|list|num|plist|string|transparent'
		// the break should stop the analysis of required types before reaching forward :x.
		},
		{'in': {'code': `to p
	forward :x ; should not affect types for x because the procedure won't execute.
		end`}, 'out': 'alphacolor|bool|easing|gradient|list|num|plist|string|transparent'},
		{'in': {'code': `assert :x`}, 'out': 'bool'},
		{'in': {'code': `assert number? :x`}, 'out': 'num'},
		{'in': {'code': `assert integer? :x`}, 'out': 'int'},
		{'in': {'code': `assert list? :x`}, 'out': 'list'},
		{'in': {'code': `assert plist? :x`}, 'out': 'plist'},
		{'in': {'code': `for ["i :x 10] []`}, 'out': 'num'},
		{'in': {'code': `for ["i 0 :x] []`}, 'out': 'num'},
		{'in': {'code': `for ["i 0 10 :x] []`}, 'out': 'num'},
		{'in': {'code': `if :x = 3 [
	stop
]
forward :x`, 'tokenTypes': [
	{'token': {'val': 3}, 'types': 'int(min=3)'}
]}, 'out': 'num(finite)'},
		{'in': {'code': `if :x = "hi [
	stop
]
forward :x`, 'tokenTypes': [
	{'token': {'val': 'hi'}, 'types': 'string(minlen=2)'}
]}, 'out': 'num(finite)|string(minlen=2)'},
		{'in': {'code': `if :x = "hi [
	stop
]
if :x = 3 [
	stop
]
if :x = true [
	stop
]
forward :x`, 'tokenTypes': [
			{'token': {'val': 'hi'}, 'types': 'string(minlen=2)'},
			{'token': {'val': 3}, 'types': 'int(min=3)'},
			{'token': {'val': true}, 'types': 'bool'}
		]}, 'out': 'bool|num(finite)|string(minlen=2)'},
		{'in': {'code': 'setProperty "x "someKey 5'}, 'out': 'plist'},
		{'in': {'code': `output exp :x`}, 'out': 'num'
			// Similar to the above case,
			// That means the :x is of interest for data-type checking.
		},
		{'in': {'code': `make "x towards :x`}, 'out': 'list<num>(minlen=2)'},
		{'in': {'code': `make "x sin :x`}, 'out': 'num(finite)'},
		{'in': {'code': `output towards :x`}, 'out': 'list<num>(minlen=2)'},
		{'in': {'code': `output sin :x`}, 'out': 'num(finite)'}
	];
	testInOutPairs(cases, wrappedGetRequiredTypesForVariableAtToken(logger), logger, {
		'stringifyIn': function(caseInputs) {
			return `code=${caseInputs.code}`;
		}
	});
}

function wrappedGetDescendentsDefinitelyExecuting(logger) {
	const mightBeGlobal = true;
	return function(caseInputs) {
		const code = caseInputs.code;
		const parseLogger = new TestParseLogger(logger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		if (tree !== undefined) {
			const interestingTokens = new Set();
			const tokenValuesMap = getMockTokenValuesMap(tree, caseInputs.tokenValues, logger);
			getDescendentsDefinitelyExecuting('x', tree, interestingTokens, mightBeGlobal, tokenValuesMap);
			return interestingTokens.size;
		}
	};
}

function testGetDescendentsDefinitelyExecuting(logger) {
	const cases = [
		{'in': {'code': ''}, 'out': 0},
		{'in': {'code': `forward :y`}, 'out': 0},
			// this would be interesting for variable y but not x.
		{'in': {'code': `queue2 "y 3`}, 'out': 0},
		{'in': {'code': `(invoke :x 3)`}, 'out': 1},
		{'in': {'code': `(invoke :x)`}, 'out': 1},
		{'in': {'code': `forward -:x`}, 'out': 1},
		{'in': {'code': `forward :x penup backward :x`}, 'out': 2},
		{'in': {'code': `jumpTo :x`}, 'out': 1},
		{'in': {'code': `queue2 "x 3`}, 'out': 1},
		{'in': {'code': `queue "x 3`}, 'out': 1},
		{'in': {'code': `output towards :x`}, 'out': 1
			// Even though output halts,
			// the towards :x will run before output does.
			// That means the :x is of interest for data-type checking.
		},
		{'in': {'code': `output exp :x`}, 'out': 1
			// Similar to the above case,
			// That means the :x is of interest for data-type checking.
		},
		{'in': {'code': `make "x towards :x`}, 'out': 1
			// Even though make assigns,
			// the towards :x will run before output does.
			// That means the :x is of interest for data-type checking.
		},
		{'in': {'code': 'setProperty "x "someKey 5'}, 'out': 1},
		{'in': {'code': `repeat 1 [ queue "x 3 ]`,
			'tokenValues': [
				{'token': {'val': 1}, 'value': 1}
			]
		}, 'out': 1},
		{'in': {'code': `while true [ queue "x 3 ]`,
			'tokenValues': [
				{'token': {'val': true}, 'value': true}
			]
		}, 'out': 1},
		{'in': {'code': `while randomRatio < 0.5 [ queue "x 3 ]`}, 'out': 0},
		{'in': {'code': `while false [ queue "x 3 ]`,
			'tokenValues': [
				{'token': {'val': false}, 'value': false}
			]
		}, 'out': 0},
		{'in': {'code': `if true [ queue "x 3 ]`,
			'tokenValues': [
				{'token': {'val': true}, 'value': true}
			]
			}, 'out': 1},
		{'in': {'code': `if randomRatio < 0.5 [ queue "x 3 ]`}, 'out': 0},
		{'in': {'code': `if false [ queue "x 3 ]`,
			'tokenValues': [
				{'token': {'val': false}, 'value': false}
			]
		}, 'out': 0},
		{'in': {'code': `if randomRatio < 0.5 [queue "x 3 ]`}, 'out': 0
			// The queue "x 3 might not execute so that doesn't count.
		},
		{'in': {'code': `forward :x ; this :x part counts.
				if randomRatio < 0.5 [queue "x 3 ]`}, 'out': 1
			// The queue "x 3 might not execute so that doesn't count.
		},
	];
	testInOutPairs(cases, wrappedGetDescendentsDefinitelyExecuting(logger), logger, {
		'stringifyIn': function(caseInputs) {
			return `code=${caseInputs.code}`;
		}
	});
}

function wrappedMightCallHaltOrAssign(logger) {
	return function(caseInputs) {
		let code = caseInputs;
		if (typeof caseInputs === 'object')
			code = caseInputs.code;
		const parseLogger = new TestParseLogger(logger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		if (tree !== undefined) {
			const mightBeGlobal = true;
			let token = tree.children[0];
			let msg;
			if (typeof caseInputs === 'object') {
				if (typeof caseInputs.startToken === 'object') {
					const tokens = flatten(tree);
					token = findToken(caseInputs.startToken, tokens, logger);
				}
			}
			else if (token === undefined || token.type !== ParseTreeTokenType.PARAMETERIZED_GROUP)
				msg = `The parse tree for code ${code} does not contain a PARAMETERIZED_GROUP token as first child.  token = ${token}`;

			if (token === undefined || token.type !== ParseTreeTokenType.PARAMETERIZED_GROUP) {
				if (msg === undefined)
					msg = `The parse tree for code ${code} does not contain a PARAMETERIZED_GROUP token.  token = ${token}`;

				logger(msg);
			}
			else {
				const result = mightCallHaltOrAssign('x', mightBeGlobal)(token);
				return result;
			}
		}
	};
}

function testHaltingCommandNames (logger) {
	for (const name of haltingCommandNames ) {
		const info = Command.getCommandInfo(name);
		if (info === undefined)
			logger(`Unable to find command information for name ${name}`);
		else if (info.primaryName !== name)
			logger(`Found command information for name ${name} but primaryName( ${info.primaryName} ) is not exactly the same`);
	}
}

function testMightCallHaltOrAssign(logger) {
	const cases = [
		{'in': `print :x`, 'out': false},
		{'in': {'code': `to p
				make "x 3
				output 1
			end

			p`, 'startToken': {
				'val': 'p',
				'type': ParseTreeTokenType.PARAMETERIZED_GROUP
			}}, 'out': true
			// true because p is a procedure that assigns to variable x 
		},
		{'in': {'code': `to p
				make "x 3
				output 1
			end

			(invoke "p)`, 'startToken': {
				'val': 'invoke'
			}}, 'out': true
			// true because p is a procedure that assigns to variable x 
		},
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
	testInOutPairs(cases, wrappedMightCallHaltOrAssign(logger), logger, {
		'stringifyIn': function(caseInputs) {
			if (typeof caseInputs === 'object')
				return `code=${caseInputs.code}`;
			else
				return caseInputs;
		}
	});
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
		{'code': 'for ["i 0 10] []',
			'child': {
				'type': ParseTreeTokenType.LIST,
				'childrenIndex': 1
			},
			'out': false
		},
		{'code': 'if randomRatio < 0.4 []',
			'child': {
				'type': ParseTreeTokenType.LIST
			},
			'out': true
		},
		{'code': 'if true []',
			'child': {
				'type': ParseTreeTokenType.LIST
			},
			'tokenValues': [
				{'token': {'val': true}, 'value': true}
			],
			'out': false
		},
		{'code': 'while randomRatio < 0.4 []',
			'child': {
				'type': ParseTreeTokenType.LIST
			},
			'out': true
		},
		{'code': 'while true []',
			'child': {
				'type': ParseTreeTokenType.LIST
			},
			'tokenValues': [
				{'token': {'val': true}, 'value': true}
			],
			'out': false
		},
		{'code': 'while false []',
			'child': {
				'type': ParseTreeTokenType.LIST
			},
			'tokenValues': [
				{'token': {'val': false}, 'value': false}
			],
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
			const tokenValuesMap = getMockTokenValuesMap(tree, caseInfo.tokenValues, plogger);
			const result = mightNotExecuteChild(child, tokenValuesMap);
			assertEquals(result, caseInfo.out, plogger);
		}
	});
}

function testPrimaryNameToChildIndexes(logger) {
	for (const [primaryName, index] of primaryNameToChildIndexes) {
		if (typeof primaryName !== 'string')
			logger(`primaryName should be a string but found ${primaryName}`);
		else {
			const info = Command.getCommandInfo(primaryName);
			if (info === undefined)
				logger(`Unable to find command information for name ${primaryName}`);
			else if (info.primaryName !== primaryName)
				logger(`Found information for name ${primaryName} but it is not exactly(case-sensitive) equal to ${info.primaryName}`);
		}
		if (!Number.isInteger(index) || index < 0)
			logger(`index must be an integer at least 0 but found ${index}`);
	}
}

export function testGetRequiredTypesForVariableAtToken(logger) {
	wrapAndCall([
		testConditionalExecution,
		testConstrainTypesByToken,
		testDefinitelyHaltOrAssign,
		testGeneral,
		testGetDescendentsDefinitelyExecuting,
		testHaltingCommandNames,
		testMightCallHaltOrAssign,
		testMightHaltOrAssign,
		testMightNotExecuteChild,
		testPrimaryNameToChildIndexes
	], logger);
};