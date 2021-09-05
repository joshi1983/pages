import { Command } from
'../../../Command.js';
import { CommandCalls } from
'../../../parse-tree-analysis/CommandCalls.js';
import { getDescendentsOfType } from
'../../../generic-parsing-utilities/getDescendentsOfType.js';
import { isAfterOrSame } from
'../../../generic-parsing-utilities/isAfterOrSame.js';
import { ParseTreeToken } from
'../../../ParseTreeToken.js';
import { ParseTreeTokenType } from
'../../../ParseTreeTokenType.js';
await Command.asyncInit();

// converts something like: 
// repeat :num [] to for ["i 1 :num] []
// or: repeat repeat :x :num [] to for ["x 1 :num] []
function convertToForLoop(cachedParseTree, repeatToken) {
	repeatToken.val = 'for';
	const settingsToken = new ParseTreeToken(null, null, repeatToken.lineIndex,
		repeatToken.colIndex + 1, ParseTreeTokenType.LIST);
	const openBracket = new ParseTreeToken('[', null, settingsToken.lineIndex,
		settingsToken.colIndex, ParseTreeTokenType.LEAF);
	const oneToken = new ParseTreeToken(1, null, openBracket.lineIndex,
		openBracket.colIndex + 1, ParseTreeTokenType.NUMBER_LITERAL);
	const instructionList = getInstructionListForRepeat(repeatToken);
	let variableNameToken = null;
	let iterationLimitToken = repeatToken.children[0];
	if (instructionList.parentNode !== repeatToken) {
		variableNameToken = repeatToken.children[0];
		iterationLimitToken = repeatToken.children[1];
	}
	const closeBracket = new ParseTreeToken(']', null, iterationLimitToken.lineIndex,
		Math.max(0, iterationLimitToken.colIndex - 1), ParseTreeTokenType.LEAF);

	settingsToken.appendChild(openBracket);
	const newTokens = [settingsToken, openBracket, oneToken, closeBracket];
	if (variableNameToken === null) {
		variableNameToken = new ParseTreeToken('i', null, settingsToken.lineIndex,
			settingsToken.colIndex, ParseTreeTokenType.STRING_LITERAL);
		newTokens.push(variableNameToken);
	}
	else if (variableNameToken.type !== ParseTreeTokenType.STRING_LITERAL) {
		const oldType = variableNameToken.type;
		variableNameToken.type = ParseTreeTokenType.STRING_LITERAL;
		cachedParseTree.tokenTypeChanged(variableNameToken, oldType);
	}
	if (variableNameToken.parentNode !== null)
		variableNameToken.remove();

	// enforce some ordering of tokens.
	// The preceding code tries to create ParseTreeTokens with the desired order but
	// it can mess up.  This fixes some of those colIndex and lineIndex problems.
	for (const [beforeToken, afterToken] of [
		[variableNameToken, oneToken], // the variable name like "x should be before the 1.
		[iterationLimitToken, closeBracket]
	]) {
		if (isAfterOrSame(beforeToken, afterToken)) {
			const [colIndex, lineIndex] = [beforeToken.colIndex, beforeToken.lineIndex];
			beforeToken.colIndex = afterToken.colIndex;
			beforeToken.lineIndex = afterToken.lineIndex;
			afterToken.colIndex = colIndex;
			afterToken.lineIndex = lineIndex;
		}
	}

	settingsToken.appendChild(variableNameToken);
	settingsToken.appendChild(oneToken);
	settingsToken.appendChild(iterationLimitToken);
	settingsToken.appendChild(closeBracket);
	cachedParseTree.tokensAdded(newTokens);
}

function getIteratorVariableName(repeatToken) {
	const firstChild = repeatToken.children[0];
	const secondChild = repeatToken.children[1];
	if (secondChild.type === ParseTreeTokenType.LIST ||
	typeof firstChild.val !== 'string')
		return 'i';

	const next = repeatToken.nextSibling;
	if (next !== null && next.type === ParseTreeTokenType.LIST) {
		return firstChild.val.toLowerCase();
	}
	return 'i';
}

function getInstructionListForRepeat(repeatToken) {
	const secondChild = repeatToken.children[1];
	if (secondChild.type === ParseTreeTokenType.LIST)
		return secondChild;
	const next = repeatToken.nextSibling;
	if (next === null || next.type !== ParseTreeTokenType.LIST)
		return null;

	return next;
}

function shouldConvertToFor(repeatToken) {
	const instructionList = getInstructionListForRepeat(repeatToken);
	const variableName = getIteratorVariableName(repeatToken);
	const iteratorReferences = getIteratorReferences(instructionList, variableName);
	for (let refToken of iteratorReferences) {
		let tok = refToken;
		while (tok !== repeatToken) {
			if (isRepeatToken(tok)) {
				return true;
			}
			if (tok.type === ParseTreeTokenType.LIST) {
				const prev = tok.previousSibling;
				if (prev !== null && isRepeatToken(prev)) {
					if (prev === repeatToken)
						break;
					else
						return true;
				}
			}
			tok = tok.parentNode;
		}
	}
	return false;
}

function isAssigningTo(variableName) {
	return function(token) {
		const info = Command.getCommandInfo(token.val);
		if (info === undefined)
			return false;

		if (info.primaryName !== 'make' && info.primaryName !== 'localmake')
			return false;
		
		const firstChild = token.children[0];
		if (firstChild.isStringLiteral() &&
		firstChild.val.toLowerCase() === variableName)
			return true;

		return false;
	};
}

function isRepeatToken(token) {
	if (token.children.length !== 2 ||
	token.type !== ParseTreeTokenType.PARAMETERIZED_GROUP)
		return false;

	const info = Command.getCommandInfo(token.val);
	if (info === undefined || info.primaryName !== 'repeat')
		return false;

	return true;
}

function getIteratorReferences(token, variableName, result) {
	if (result === undefined)
		result = [];
	if (CommandCalls.tokenMatchesPrimaryName(token, 'repeat')) {
		const nestedRepeatVariableName = getIteratorVariableName(token);
		if (nestedRepeatVariableName === variableName)
			return;
	}
	if (token.type === ParseTreeTokenType.VARIABLE_READ &&
	token.val.toLowerCase() === variableName)
		result.push(token);
	else {
		for (const child of token.children) {
			if (getDescendentsOfType(child, ParseTreeTokenType.PARAMETERIZED_GROUP).
				some(isAssigningTo(variableName)))
				break;
			getIteratorReferences(child, variableName, result);
		}
	}
	return result;
}

function isOfInterest(call) {
	if (!isRepeatToken(call))
		return false;

	const instructionList = getInstructionListForRepeat(call);
	if (instructionList === null)
		return false;

	if (instructionList.parentNode !== call)
		return true;

	const variableName = getIteratorVariableName(call);
	const iteratorReferences = getIteratorReferences(instructionList, variableName);
	return iteratorReferences.length !== 0;
}

export function repeatFixer(cachedParseTree, fixLogger) {
	const repeats = cachedParseTree.getTokensByType(ParseTreeTokenType.PARAMETERIZED_GROUP).
		filter(isOfInterest);
	repeats.forEach(function(repeatToken) {
		const iteratorVariableName = getIteratorVariableName(repeatToken);
		const instructionList = getInstructionListForRepeat(repeatToken);
		const iteratorReferences = getIteratorReferences(instructionList, iteratorVariableName);
		if (shouldConvertToFor(repeatToken)) {
			convertToForLoop(cachedParseTree, repeatToken);
			fixLogger.log(`Replaced repeat-loop with for-loop because that is a good kind of WebLogo loop for naming an iterator ${iteratorVariableName}.`, repeatToken);
		}
		else {
			if (instructionList.parentNode !== repeatToken) {
				const firstChild = repeatToken.children[0];
				firstChild.remove();
				cachedParseTree.tokenRemoved(firstChild);
				instructionList.remove();
				repeatToken.appendChild(instructionList);
				if (iteratorReferences.length === 0) {
					fixLogger.log(`Removed iterator variable name specifier because WebLogo's repeat-loops do not have them.`, repeatToken);
					return;
				}
			}
			cachedParseTree.tokensRemoved(iteratorReferences);
			for (const variableReadToken of iteratorReferences) {
				variableReadToken.type = ParseTreeTokenType.PARAMETERIZED_GROUP;
				variableReadToken.val = 'repcount';
			}
			cachedParseTree.tokensAdded(iteratorReferences);
			fixLogger.log(`Replaced ${iteratorReferences.length} reference(s) to ${iteratorVariableName} with repcount because that is how WebLogo's repeat-loops work.`, repeatToken);
		}
	});
	return repeats.length !== 0;
};