import { Command } from
'../../../Command.js';
import { DataTypes } from
'../../../data-types/DataTypes.js';
import { getDescendentsOfType } from
'../../../generic-parsing-utilities/getDescendentsOfType.js';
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

function mightNotExecuteChild(parent, child) {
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
}

export function isDefinitelyExecutingTokenOfInterest(variableName, mightBeGlobal) {
	return function(token) {
		if (token.type === ParseTreeTokenType.PARAMETERIZED_GROUP) {
			if (mightBeGlobal) {
				const info = Command.getCommandInfo(token.val);
				if (info === undefined)
					return false;
			}
		}
		else if ((token.isStringLiteral() || token.type === ParseTreeTokenType.VARIABLE_READ) &&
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
	};
}

function getDescendentsDefinitelyExecuting(variableName, token, result, mightBeGlobal) {
	if (isDefinitelyExecutingTokenOfInterest(token)) {
		result.add(token);
	}
	for (const child of token.children) {
		if (mightHaltOrAssign(variableName, child, mightBeGlobal))
			break;
		if (!mightNotExecuteChild(token, child))
			getDescendentsDefinitelyExecuting(variableName, child, result, mightBeGlobal);
	}
}

function definitelyHaltOrAssign(variableName, token) {
	const calls = getDescendentsOfType(token, ParseTreeTokenType.PARAMETERIZED_GROUP).
		filter(mightCallHaltOrAssign(variableName, true));
	for (let call of calls) {
		let descendent = call;
		while (descendent !== call) {
			const parent = descendent.parentNode;
			if (mightNotExecuteChild(parent, descendent))
				return false;

			descendent = parent;
		}
	}
	return true;
}

export function mightHaltOrAssign(variableName, token, mightBeGlobal) {
	if (!(token instanceof ParseTreeToken))
		throw new Error(`token must be a ParseTreeToken but found ${token}`);

	return getDescendentsOfType(token, ParseTreeTokenType.PARAMETERIZED_GROUP).
		some(mightCallHaltOrAssign(variableName, mightBeGlobal));
};

function constrainTypesByToken(variableName, token, dataTypes, mightBeGlobal) {
	const tokens = new Set();
	getDescendentsDefinitelyExecuting(variableName, token, tokens, mightBeGlobal);
	for (const tok of tokens) {
		let requiredTypesForTok;
		if (tok.type === ParseTreeTokenType.VARIABLE_READ)
			requiredTypesForTok = getRequiredTypesForTokenBasic(tok);
		if (requiredTypesForTok !== undefined) {
			dataTypes.intersectWith(requiredTypesForTok);
		}
	}
}

export function getRequiredTypesForVariableAtToken(variableName, startToken, mightBeGlobal) {
	if (typeof variableName !== 'string')
		throw new Error(`variableName must be a string but found ${variableName}`);
	if (!(startToken instanceof ParseTreeToken))
		throw new Error(`startToken must be a ParseTreeToken but found ${startToken}`);
	if (typeof mightBeGlobal !== 'boolean')
		throw new Error(`mightBeGlobal must be a boolean but found ${mightBeGlobal}`);

	const instructionList = startToken.parentNode;
	const children = instructionList.children;
	const startIndex = children.indexOf(startToken);
	const addedTypes = new DataTypes('');
	const result = new DataTypes('*');
	for (let i = startIndex; i < children.length; i++) {
		const child = children[i];
		if (definitelyHaltOrAssign(variableName, child))
			break;
		else if (mightHaltOrAssign(variableName, child, mightBeGlobal)) {
			const branchedTypes = result.clone();
			constrainTypesByToken(variableName, child, branchedTypes, mightBeGlobal);
			addedTypes.addTypes(branchedTypes);
		}
		else {
			constrainTypesByToken(variableName, child, result, mightBeGlobal);
		}
	}
	result.addTypes(addedTypes);
	return result;
};