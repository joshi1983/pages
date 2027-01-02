import { Command } from
'../../Command.js';
import { DataTypes } from
'../../data-types/DataTypes.js';
import { evaluateTokensBasic } from
'./evaluateTokensBasic.js';
import { flatten } from
'../../generic-parsing-utilities/flatten.js';
import { getTokenTypesAdvanced2 } from
'./getTokenTypesAdvanced2.js';
import { getTokenValueAdvanced } from
'./getTokenValueAdvanced.js';
import { ParseTreeTokenType } from
'../../ParseTreeTokenType.js';
import { Variables } from
'./Variables.js';

function analyseTokens(tokens, tokenValues, tokenDataTypes) {
	if (!(tokenValues instanceof Map))
		throw new Error(`tokenValues must be a Map but tokenValues=${tokenValues}`);

	if (!(tokenDataTypes instanceof Map))
		throw new Error(`tokenDataTypes must be a Map but tokenDataTypes=${tokenDataTypes}`);

	const variables = new Variables();
	let count = 0;
	for (const token of tokens) {
		let value = tokenValues.get(token);
		if (value === undefined) {
			value = getTokenValueAdvanced(token, tokenValues, variables);
			if (value !== undefined) {
				const types = DataTypes.getTypesCompatibleWithValue2(value);
				tokenValues.set(token, value);
				tokenDataTypes.set(token, types);
				count++;
			}
		}
	}
	return count;
}

function simulateInstructionList(instructionList, tokenValues, tokenDataTypes,
variableValues, variableTypes) {
	if (!(variableValues instanceof Map))
		throw new Error(`variableValues must be a Map but found ${variableValues}`);

	if (!(variableTypes instanceof Map))
		throw new Error(`variableTypes must be a Map but found ${variableTypes}`);

	for (let child of instructionList.children) {
		while (child.type === ParseTreeTokenType.CURVED_BRACKET_EXPRESSION &&
		child.children.length === 3)
			child = child.children[1]; // for example in: (print "hi), we want child to represent the print.

		if (child.type === ParseTreeTokenType.PARAMETERIZED_GROUP) {
			const info = Command.getCommandInfo(child.val);
			if (info !== undefined) {
				if (info.primaryName === 'make' ||
				info.primaryName === 'localmake') {
					const leftChild = child.children[0];
					if (leftChild.isStringLiteral()) {
						const variableName = leftChild.val.toLowerCase();
						const rightChild = child.children[1];
						const value = tokenValues.get(rightChild);
						let types = tokenDataTypes.get(rightChild);
						if (value !== undefined || types !== undefined) {
							if (value !== undefined) {
								types = DataTypes.getTypesCompatibleWithValue2(value);
								tokenDataTypes.set(rightChild, types);
								variableValues.set(variableName, value);
							}
							else {
								variableValues.delete(variableName);
							}
							variableTypes.set(variableName, types);
						}
					}
				}
				else if (info.primaryName === 'break' ||
				info.primaryName === 'stop')
					break;
				else if (info.primaryName === 'output') {
					return tokenDataTypes.get(child.children[0]);
				}
			}
		}
	}
}

// Decides if the given token is a waste of time to process.
// (, ), [, ], procedure names in their definitions are useless. 
function mightBeOfInterest(token) {
	if (token.type === ParseTreeTokenType.LEAF ||
	token.type === ParseTreeTokenType.TREE_ROOT)
		return false;
	if (token.type === ParseTreeTokenType.IDENTIFIER &&
	token.parentNode.type === ParseTreeTokenType.PROCEDURE_START_KEYWORD)
		return false;
	return true;
}

function propogateTokenEqualities(tokenEqualitiesMap, tokenValues, tokenDataTypes) {
	for (const [fromToken, toTokens] of tokenEqualitiesMap) {
		const value = tokenValues.get(fromToken);
		let fromDataTypes = tokenDataTypes.get(fromToken);
		if (value !== undefined) {
			for (const toToken of toTokens) {
				tokenValues.set(toToken, value);
			}
			if (fromDataTypes === undefined)
				fromDataTypes = DataTypes.getTypesCompatibleWithValue2(value);
		}
		if (fromDataTypes !== undefined)
			for (const toToken of toTokens) {
				tokenDataTypes.set(toToken, fromDataTypes);
			}
	}
}

function removeTokensIn(a, set) {
	return a.filter(t => !set.has(t));
}

/*
tokenEqualitiesMap keys should be ParseTreeTokens.
tokenEqualitiesMap values should be Set of ParseTreeTokens.
*/
export function simulateExecution(root, tokenEqualitiesMap) {
	if (!(tokenEqualitiesMap instanceof Map))
		throw new Error(`tokenEqualitiesMap must be a Map but found ${tokenEqualitiesMap}`);

	let tokens = flatten(root).filter(mightBeOfInterest);
	const tokenValues = evaluateTokensBasic(tokens);
	const tokenDataTypes = new Map();
	for (const token of tokenValues.keys()) {
		const value = tokenValues.get(token);
		const types = DataTypes.getTypesCompatibleWithValue2(value);
		tokenDataTypes.set(token, types);
	}
	do {
		propogateTokenEqualities(tokenEqualitiesMap, tokenValues, tokenDataTypes);
	}
	while (analyseTokens(tokens, tokenValues, tokenDataTypes) !== 0);
	tokens = removeTokensIn(tokens, tokenValues);
	for (const token of tokens) {
		const types = getTokenTypesAdvanced2(token, tokenValues, tokenDataTypes);
		if (types !== undefined)
			tokenDataTypes.set(token, types);
	}

	const procedureReturnTypes = new Map();
	for (const procedureToken of
	root.children.filter(c => c.type === ParseTreeTokenType.PROCEDURE_START_KEYWORD)) {
		const instructionList = procedureToken.children[2];
		if (instructionList !== undefined) {
			const variableValues = new Map();
			const variableTypes = new Map();
			const resultTypes = simulateInstructionList(instructionList, tokenValues, tokenDataTypes,
				variableValues, variableTypes);
			if (resultTypes !== undefined) {
				const procedureNameToken = procedureToken.children[0];
				if (procedureNameToken.type === ParseTreeTokenType.IDENTIFIER) {
					const procedureName = procedureNameToken.val.toLowerCase();
					procedureReturnTypes.set(procedureName, resultTypes);
				}
			}
		}
	}
	// FIXME: trace global instruction list.

	// cycle a few times through all tokens refining their data types and values.

	return [
		tokenValues,
		tokenDataTypes
	];
};