import { Command } from
'../../../Command.js';
import { CommandCalls } from
'../../CommandCalls.js';
import { DataTypes } from
'../../../data-types/DataTypes.js';
import { getDescendentsOfType } from
'../../../generic-parsing-utilities/getDescendentsOfType.js';
import { getRefTypes } from '../getRefTypes.js';
import { getRequiredTypesForTokenAdvanced } from
'../getRequiredTypesForTokenAdvanced.js';
import { getSatisfyingDataTypes } from
'./getSatisfyingDataTypes.js';
import { ParseTreeToken } from
'../../../ParseTreeToken.js';
import { ParseTreeTokenType } from
'../../../ParseTreeTokenType.js';

export const conditionalExecution = new Map([
	// do.while and forever are left out because
	// they always run their instruction lists at least once.
	['if', [1]],
	['ifelse', [1, 2]],
	['repeat', [1]],
	['until', [1]],
	['while', [1]]
]);

function intersectWithEvaluationToTrue(variableName, expressionToken, result,
tokenTypesMap, tokenValuesMap) {
	const satisfyingTypes = getSatisfyingDataTypes(
		expressionToken, variableName, tokenTypesMap, tokenValuesMap);
	if (satisfyingTypes !== undefined)
		result.intersectWith(satisfyingTypes);
}

function intersectWithRequiredConditionsToHaltOrAssign(variableName, token, result,
tokenTypesMap, tokenValuesMap) {
	if (token.type === ParseTreeTokenType.PARAMETERIZED_GROUP) {
		const info = Command.getCommandInfo(token.val);
		if (info !== undefined) {
			if (['if', 'while'].indexOf(info.primaryName) !== -1) {
				const conditionToken = token.children[0];
				intersectWithEvaluationToTrue(variableName, conditionToken, result,
tokenTypesMap, tokenValuesMap);
			}
		}
	}
}

export function mightCallHaltOrAssign(variableName, mightBeGlobal) {
	return function(call) {
		const info = Command.getCommandInfo(call.val);
		if (info === undefined) {
			if (mightBeGlobal)
				return true;
			return false;
		}
		else if (info.primaryName === 'output' || info.primaryName === 'stop') {
			return true;
		}
		else if (info.primaryName === 'make' || info.primaryName === 'localmake') {
			const firstChild = call.children[0];
			if (firstChild === undefined || !firstChild.isStringLiteral())
				return false;

			const assignedVariableName = firstChild.val.toLowerCase();
			return assignedVariableName === variableName;
		}
		return false;
	};
}

export function mightNotExecuteChild(child) {
	const parent = child.parentNode;
	if (parent.type !== ParseTreeTokenType.PARAMETERIZED_GROUP)
		return false;

	const info = Command.getCommandInfo(parent.val);
	if (info === undefined)
		return false;

	const childrenIndexes = conditionalExecution.get(info.primaryName);
	if (childrenIndexes === undefined)
		return false;

	const childIndex = parent.children.indexOf(child);

	return childrenIndexes.indexOf(childIndex) !== -1;
};

function isDefinitelyExecutingTokenOfInterest(variableName, token) {
	if ((token.isStringLiteral() || token.type === ParseTreeTokenType.VARIABLE_READ) &&
	token.val.toLowerCase() === variableName) {
		if (token.isStringLiteral()) {
			const parent = token.parentNode;
			if (parent.type === ParseTreeTokenType.PARAMETERIZED_GROUP) {
				return true;
			}
		}
		else
			return true;
	}
	return false;
}

export function getDescendentsDefinitelyExecuting(variableName, token, result, mightBeGlobal) {
	if (isDefinitelyExecutingTokenOfInterest(variableName, token)) {
		result.add(token);
	}
	for (const child of token.children) {
		if (mightHaltOrAssign(variableName, child, mightBeGlobal))
			break;
		if (!mightNotExecuteChild(child))
			getDescendentsDefinitelyExecuting(variableName, child, result, mightBeGlobal);
	}
};

function getAllDescendentsDefinitelyExecuting(variableName, token, result, mightBeGlobal) {
	result.add(token);
	for (const child of token.children) {
		if (mightHaltOrAssign(variableName, child, mightBeGlobal))
			break;
		if (!mightNotExecuteChild(child))
			getAllDescendentsDefinitelyExecuting(variableName, child, result, mightBeGlobal);
	}
}

export function definitelyHaltOrAssign(variableName, token, mightBeGlobal) {
	const executingTokens = new Set();
	getAllDescendentsDefinitelyExecuting(variableName, token, executingTokens, mightBeGlobal);
	const calls = Array.from(executingTokens).filter(token => token.type === ParseTreeTokenType.PARAMETERIZED_GROUP).
		filter(mightCallHaltOrAssign(variableName, true));
	for (let call of calls) {
		const info = Command.getCommandInfo(call.val);
		if (info !== undefined) {
			return true;
		}
	}
	return false;
};

export function mightHaltOrAssign(variableName, token, mightBeGlobal) {
	if (!(token instanceof ParseTreeToken))
		throw new Error(`token must be a ParseTreeToken but found ${token}`);

	return getDescendentsOfType(token, ParseTreeTokenType.PARAMETERIZED_GROUP).
		some(mightCallHaltOrAssign(variableName, mightBeGlobal));
};

export function constrainTypesByToken(variableName, token, dataTypes, mightBeGlobal,
tokenTypesMap) {
	if (typeof mightBeGlobal !== 'boolean')
		throw new Error(`mightBeGlobal must be boolean but found ${mightBeGlobal}`);
	if (!(tokenTypesMap instanceof Map))
		throw new Error(`tokenTypesMap must be a Map but found ${tokenTypesMap}`);

	const tokens = new Set();
	getDescendentsDefinitelyExecuting(variableName, token, tokens, mightBeGlobal);
	for (const tok of tokens) {
		let requiredTypesForTok;
		if (tok.type === ParseTreeTokenType.VARIABLE_READ)
			requiredTypesForTok = getRequiredTypesForTokenAdvanced(tok, tokenTypesMap);
		else
			requiredTypesForTok = getRefTypes(tok);

		if (requiredTypesForTok === null) {
			dataTypes.clear();
			break;
		}
		else if (requiredTypesForTok !== undefined && requiredTypesForTok !== '*') {
			if (typeof requiredTypesForTok === 'string')
				requiredTypesForTok = new DataTypes(requiredTypesForTok);
			dataTypes.intersectWith(requiredTypesForTok);
		}
	}
};

export function getRequiredTypesForVariableAtToken(variableName, startToken,
mightBeGlobal, tokenTypesMap, tokenValuesMap) {
	if (typeof variableName !== 'string')
		throw new Error(`variableName must be a string but found ${variableName}`);
	if (!(startToken instanceof ParseTreeToken))
		throw new Error(`startToken must be a ParseTreeToken but found ${startToken}`);
	if (typeof mightBeGlobal !== 'boolean')
		throw new Error(`mightBeGlobal must be a boolean but found ${mightBeGlobal}`);
	if (!tokenTypesMap instanceof Map)
		throw new Error(`tokenTypesMap must be a Map but found ${tokenTypesMap}`);
	if (!(tokenValuesMap instanceof Map))
		throw new Error(`tokenValuesMap must be a Map but found ${tokenValuesMap}`);

	const instructionList = startToken.parentNode;
	const children = instructionList.children;
	const startIndex = children.indexOf(startToken);
	const addedTypes = new DataTypes('');
	const result = new DataTypes('*');
	for (let i = startIndex; i < children.length; i++) {
		const child = children[i];
		if (child.type !== ParseTreeTokenType.PROCEDURE_START_KEYWORD) {
			if (definitelyHaltOrAssign(variableName, child, mightBeGlobal))
				break;
			else if (mightHaltOrAssign(variableName, child, mightBeGlobal)) {
				const branchedTypes = result.deepClone();
				intersectWithRequiredConditionsToHaltOrAssign(variableName, child, branchedTypes,
					tokenTypesMap, tokenValuesMap);
				constrainTypesByToken(variableName, child, branchedTypes, mightBeGlobal, tokenTypesMap);
				addedTypes.addTypes(branchedTypes);
			}
			else if (CommandCalls.tokenMatchesPrimaryName(child, 'assert')) {
				const expressionToken = child.children[0];
				intersectWithEvaluationToTrue(variableName, expressionToken, result,
					tokenTypesMap, tokenValuesMap);
			}
			else {
				constrainTypesByToken(variableName, child, result, mightBeGlobal, tokenTypesMap);
			}
		}
	}
	result.addTypes(addedTypes);
	return result;
};