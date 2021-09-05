import { Command } from
'../../../../../modules/parsing/Command.js';
import { conditionalExecution,
isDefinitelyExecutingTokenOfInterest, mightCallHaltOrAssign, mightHaltOrAssign } from
'../../../../../modules/parsing/parse-tree-analysis/variable-data-types/variable-assignment-scopes/getRequiredTypesForVariableAtToken.js';
import { flatten } from
'../../../../../modules/parsing/generic-parsing-utilities/flatten.js';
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

function wrappedIsDefinitelyExecutingTokenOfInterest(logger) {
	const mightBeGlobal = true;
	const checker = isDefinitelyExecutingTokenOfInterest('x', mightBeGlobal);
	return function(code) {
		const parseLogger = new TestParseLogger(logger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		if (tree !== undefined) {
			const interestingTokens = flatten(tree).filter(checker);
			return interestingTokens.length;
		}
	};
}

function testIsDefinitelyExecutingTokenOfInterest(logger) {
	const cases = [
		{'in': '', 'out': 0},
		{'in': `forward :y`, 'out': 0},
			// this would be interesting for variable y but not x.
		{'in': `queue2 "y 3`, 'out': 0},
		{'in': `forward :x`, 'out': 1},
		{'in': `forward :x penup backward :x`, 'out': 2},
		{'in': `jumpTo :x`, 'out': 1},
		{'in': `queue2 "x 3`, 'out': 1},
		{'in': `queue "x 3`, 'out': 1}
	];
	testInOutPairs(cases, wrappedIsDefinitelyExecutingTokenOfInterest(logger), logger);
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

export function testGetRequiredTypesForVariableAtToken(logger) {
	wrapAndCall([
		testConditionalExecution,
		testIsDefinitelyExecutingTokenOfInterest,
		testMightCallHaltOrAssign,
		testMightHaltOrAssign
	], logger);
};