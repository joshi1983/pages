import { Command } from
'../../../Command.js';
import { CommandCalls } from
'../../CommandCalls.js';
import { DataTypes } from
'../../../data-types/DataTypes.js';
import { getDescendentsOfType } from
'../../../generic-parsing-utilities/getDescendentsOfType.js';
import { getVariableNameFromForToken } from
'../../validation/validateForLoops.js';
import { getRefTypes } from '../getRefTypes.js';
import { getRequiredTypesForTokenAdvanced } from
'../getRequiredTypesForTokenAdvanced.js';
import { getSatisfyingDataTypes } from
'./getSatisfyingDataTypes.js';
import { isLoop } from
'../../isLoop.js';
import { isNumber } from
'../../../../isNumber.js';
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

export const haltingCommandNames = new Set([
	'break', 'output', 'stop'
]);

export const primaryNameToChildIndexes = new Map([
	['invoke', 0],
	['map', 0],
	['sort', 1],
	['sorted?', 1]
]);

const branchingNames = new Set();
for (const info of Command.getCommandsWithInstructionLists()) {
	if (info.primaryName !== 'forever')
		branchingNames.add(info.primaryName);
}

export function constrainTypesByToken(variableName, token, dataTypes, mightBeGlobal,
tokenTypesMap, tokenValuesMap) {
	if (typeof mightBeGlobal !== 'boolean')
		throw new Error(`mightBeGlobal must be boolean but found ${mightBeGlobal}`);
	if (!(tokenTypesMap instanceof Map))
		throw new Error(`tokenTypesMap must be a Map but found ${tokenTypesMap}`);
	if (!(tokenValuesMap instanceof Map))
		throw new Error(`tokenValuesMap must be a Map but found ${tokenValuesMap}`);

	const tokens = new Set();
	getDescendentsDefinitelyExecuting(variableName, token, tokens, mightBeGlobal, tokenValuesMap);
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

export function definitelyHaltOrAssign(variableName, token, mightBeGlobal, tokenValuesMap) {
	const executingTokens = new Set();
	getAllDescendentsDefinitelyExecuting(variableName, token, executingTokens,
		mightBeGlobal, tokenValuesMap);
	const calls = Array.from(executingTokens).filter(token =>
		token.type === ParseTreeTokenType.PARAMETERIZED_GROUP).
		filter(mightCallHaltOrAssign(variableName, true));
	for (let call of calls) {
		const info = Command.getCommandInfo(call.val);
		if (info !== undefined) {
			return true;
		}
	}
	return false;
};

function definitelyHaltsOrAssigns(call, variableName) {
	while (call.type === ParseTreeTokenType.CURVED_BRACKET_EXPRESSION &&
	call.children.length === 3)
		call = call.children[1];

	if (call.type !== ParseTreeTokenType.PARAMETERIZED_GROUP)
		return false;

	const info = Command.getCommandInfo(call.val);
	if (info !== undefined) {
		if (haltingCommandNames.has(info.primaryName))
			return true;
		else if (info.primaryName === 'for') {
			let assignedVariableName = getVariableNameFromForToken(call);
			if (assignedVariableName !== undefined &&
			assignedVariableName.toLowerCase() === variableName)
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
	}
}

function getAllDescendentsDefinitelyExecuting(variableName, token, result,
mightBeGlobal, tokenValuesMap) {
	result.add(token);
	for (let child of token.children) {
		if (definitelyHaltsOrAssigns(child, variableName)) {
			while (child.type === ParseTreeTokenType.CURVED_BRACKET_EXPRESSION &&
			child.children.length === 3)
				child = child.children[1];

			result.add(child);
			break;
		}
		else if (mightHaltOrAssign(variableName, child, mightBeGlobal)) {
			if (!mightNotExecuteChild(child, tokenValuesMap)) {
				for (const grandChild of child.children) {
					if (!mightNotExecuteChild(grandChild, tokenValuesMap)) {
						if (mightHaltOrAssign(variableName, grandChild, mightBeGlobal)) {
							if (definitelyHaltsOrAssigns(grandChild, variableName))
								result.add(grandChild);
							break;
						}
						else 
							getAllDescendentsDefinitelyExecuting(variableName, grandChild, result,
								mightBeGlobal, tokenValuesMap);
					}
				}
			}
			break;
		}
		if (!mightNotExecuteChild(child, tokenValuesMap))
			getAllDescendentsDefinitelyExecuting(variableName, child, result, mightBeGlobal, tokenValuesMap);
	}
}

function getChildIndexToConstrainTypesFor(variableName, token) {
	let childIndexToConstrain;
	const info = Command.getCommandInfo(token.val);
	if (info !== undefined) {
		if (info.primaryName === 'output')
			childIndexToConstrain = 0;
		else if (isDefinitelyMakeAssigning(variableName, token))
			childIndexToConstrain = 1;
		else {
			if (primaryNameToChildIndexes.has(info.primaryName)) {
				childIndexToConstrain = primaryNameToChildIndexes.get(info.primaryName);
			}
		}
	}
	return childIndexToConstrain;
}

export function getDescendentsDefinitelyExecuting(variableName, token, result, mightBeGlobal,
tokenValuesMap) {
	if (!(tokenValuesMap instanceof Map))
		throw new Error(`tokenValuesMap must be a Map but found ${tokenValuesMap}`);

	if (isDefinitelyExecutingTokenOfInterest(variableName, token)) {
		result.add(token);
	}
	for (let child of token.children) {
		while (child.type === ParseTreeTokenType.CURVED_BRACKET_EXPRESSION &&
		child.children.length === 3)
			child = child.children[1];
		if (isDefinitelyMakeAssigning(variableName, child)) {
			const assignedValueToken = child.children[1];
			getDescendentsDefinitelyExecuting(variableName, assignedValueToken, result,
				mightBeGlobal,tokenValuesMap);
			break;
		}
		if (mightHaltOrAssign(variableName, child, mightBeGlobal)) {
			if (!isLoop(child))
				getDescendentsDefinitelyExecuting(variableName, child, result,
					mightBeGlobal,tokenValuesMap);
			break;
		}
		if (!mightNotExecuteChild(child, tokenValuesMap))
			getDescendentsDefinitelyExecuting(variableName, child, result, mightBeGlobal,
				tokenValuesMap);
	}
};

function getNextTokenToExecuteAfterInstructionList(instructionList) {
	const parent = instructionList.parentNode;
	if (parent !== null && parent.type === ParseTreeTokenType.PARAMETERIZED_GROUP) {
		const info = Command.getCommandInfo(parent.val);
		if (info !== undefined) {
			if (info.primaryName === 'if' || info.primaryName === 'ifelse') {
				const next = parent.nextSibling;
				if (next === null)
					return getNextTokenToExecuteAfterInstructionList(parent.parentNode);

				return next;
			}
		}
	}
}
function intersectWithEvaluationToTrue(variableName, expressionToken, result,
tokenTypesMap, tokenValuesMap) {
	const satisfyingTypes = getSatisfyingDataTypes(
		expressionToken, variableName, tokenTypesMap, tokenValuesMap);
	if (satisfyingTypes !== undefined)
		result.intersectWith(satisfyingTypes);
}

function intersectWithRequiredConditionsToHaltOrAssign(variableName, token, result,
mightBeGlobal, tokenTypesMap, tokenValuesMap) {
	while (token.type === ParseTreeTokenType.CURVED_BRACKET_EXPRESSION &&
	token.children.length === 3)
		token = token.children[1];
	if (token.type === ParseTreeTokenType.PARAMETERIZED_GROUP) {
		const info = Command.getCommandInfo(token.val);
		if (info !== undefined) {
			if (['if', 'while'].indexOf(info.primaryName) !== -1) {
				const conditionToken = token.children[0];
				intersectWithEvaluationToTrue(variableName, conditionToken, result,
tokenTypesMap, tokenValuesMap);
			}
			else if (primaryNameToChildIndexes.has(info.primaryName)) {
				const childIndex = primaryNameToChildIndexes.get(info.primaryName);
				constrainTypesByToken(variableName, token.children[childIndex], result,
					mightBeGlobal, tokenTypesMap, tokenValuesMap);
			}
		}
	}
}

function isDefinitelyExecutingTokenOfInterest(variableName, token) {
	if ((token.isStringLiteral() || token.type === ParseTreeTokenType.VARIABLE_READ) &&
	token.val.toLowerCase() === variableName) {
		if (token.isStringLiteral()) {
			const parent = token.parentNode;
			if (parent.type === ParseTreeTokenType.PARAMETERIZED_GROUP) {
				return true;
				// token might be a reference to a variable like "x in queue "x 3.
			}
		}
		else
			return true;
	}
	return false;
}

function isDefinitelyMakeAssigning(variableName, callToken) {
	if (callToken.type === ParseTreeTokenType.PARAMETERIZED_GROUP &&
		callToken.children.length === 2 &&
		callToken.children[0].isStringLiteral() &&
		callToken.children[0].val.toLowerCase() === variableName) {
		const info = Command.getCommandInfo(callToken.val);
		if (info !== undefined &&
		(info.primaryName === 'localmake' || info.primaryName === 'make')) {
			return true;
		}
	}
	return false;
}

function mightCallBranchControlPath(tokenValuesMap) {
	return function(token) {
		const info = Command.getCommandInfo(token.val);
		if (info === undefined)
			return false;
		if (info.primaryName === 'if' ||
		info.primaryName === 'while') {
			const conditionVal = tokenValuesMap.get(token.children[0]);
			if (conditionVal === true)
				return false;
		}
		return branchingNames.has(info.primaryName);
	};
}

function mightBranchControlPath(token, tokenValuesMap) {
	return getDescendentsOfType(token, ParseTreeTokenType.PARAMETERIZED_GROUP).
		some(mightCallBranchControlPath(tokenValuesMap));
}

export function mightCallHaltOrAssign(variableName, mightBeGlobal) {
	return function(call) {
		if (definitelyHaltsOrAssigns(call, variableName))
			return true;

		const info = Command.getCommandInfo(call.val);
		if (info === undefined) {
			if (mightBeGlobal)
				return true;
			return false;
		}
		else if (primaryNameToChildIndexes.has(info.primaryName)) {
			const cprocIndex = primaryNameToChildIndexes.get(info.primaryName);
			const child = call.children[cprocIndex];
			if (child.isStringLiteral()) {
				const cprocInfo = Command.getCommandInfo(child.val);
				if (cprocInfo === undefined)
					return mightBeGlobal;
				else if (!primaryNameToChildIndexes.has(cprocInfo.primaryName) &&
				!haltingCommandNames.has(cprocInfo.primaryName))
					return false;
			}
			else
				return true;
		}
		return false;
	};
}

export function mightHaltOrAssign(variableName, token, mightBeGlobal) {
	if (!(token instanceof ParseTreeToken))
		throw new Error(`token must be a ParseTreeToken but found ${token}`);

	return getDescendentsOfType(token, ParseTreeTokenType.PARAMETERIZED_GROUP).
		some(mightCallHaltOrAssign(variableName, mightBeGlobal));
};

export function mightNotExecuteChild(child, tokenValuesMap) {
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
	if (childIndex !== 0) {
		const firstChild = parent.children[0];
		const value = tokenValuesMap.get(firstChild);
		if (info.primaryName === 'if' || info.primaryName === 'while') {
			if (value === false)
				return true;
			else if (value === true)
				return false;
		}
		else if (info.primaryName === 'for') {
			const settingsTokens = firstChild.children.filter(t => t.type !== ParseTreeTokenType.LEAF);
			if (settingsTokens.length === 3) {
				return false; // For example, ["i 0 10]
			}
			else if (settingsTokens.length === 4) {
				const initVal = tokenValuesMap.get(settingsTokens[1]);
				const finalVal = tokenValuesMap.get(settingsTokens[2]);
				const stepVal = tokenValuesMap.get(settingsTokens[3]);
				if (initVal !== finalVal && stepVal !== 0 &&
				isNumber(initVal) && isNumber(finalVal) && isNumber(stepVal)) {
					if ((finalVal - initVal) / stepVal < 0)
						return true;
						// weird case but a for-loop can be given settings that prevent it from ever executing its instruction list.
						// for example, for ["i 0 -1 1]
						// That example is similar to this while loop.
						// make "i 0
						// while :i < -1 [
						//    make "i :i + 1
						// ]
				}
			}
		}
		else if (info.primaryName === 'repeat') {
			if (isNumber(value)) {
				if (value >= 1)
					return false;
				if (value < 1)
					return true;
			}
		}
	}
	return childrenIndexes.indexOf(childIndex) !== -1;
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
	let stopTracing = false;
	for (let i = startIndex; i < children.length; i++) {
		const child = children[i];
		if (child.type !== ParseTreeTokenType.PROCEDURE_START_KEYWORD) {
			if (definitelyHaltOrAssign(variableName, child, mightBeGlobal, tokenValuesMap)) {
				stopTracing = true;
				let childIndexToConstrain = getChildIndexToConstrainTypesFor(variableName, child);
				if (childIndexToConstrain !== undefined) {
					const tokenToConstrain = child.children[childIndexToConstrain];
					constrainTypesByToken(variableName, tokenToConstrain, result, mightBeGlobal,
						tokenTypesMap, tokenValuesMap);
				}
				break;
			}
			else if (mightHaltOrAssign(variableName, child, mightBeGlobal)) {
				let branchedTypes = result;
				let mightBranch = mightBranchControlPath(child, tokenValuesMap);
				if (mightBranch)
					branchedTypes = result.deepClone();

				intersectWithRequiredConditionsToHaltOrAssign(variableName, child, branchedTypes,
					mightBeGlobal, tokenTypesMap, tokenValuesMap);
				constrainTypesByToken(variableName, child, branchedTypes, mightBeGlobal,
					tokenTypesMap, tokenValuesMap);
				if (mightBranch)
					addedTypes.addTypes(branchedTypes);
				stopTracing = true;
			}
			else if (CommandCalls.tokenMatchesPrimaryName(child, 'assert')) {
				const expressionToken = child.children[0];
				intersectWithEvaluationToTrue(variableName, expressionToken, result,
					tokenTypesMap, tokenValuesMap);
			}
			else {
				constrainTypesByToken(variableName, child, result, mightBeGlobal,
					tokenTypesMap, tokenValuesMap);
			}
		}
	}
	if (stopTracing === false) {
		const nextToken = getNextTokenToExecuteAfterInstructionList(instructionList);
		if (nextToken !== undefined) {
			const types = getRequiredTypesForVariableAtToken(variableName, nextToken,
				mightBeGlobal, tokenTypesMap, tokenValuesMap);
			if (types !== undefined) {
				result.intersectWith(types);
			}
		}
	}
	result.addTypes(addedTypes);
	return result;
};