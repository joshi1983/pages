import { ArrayUtils } from '../../../../ArrayUtils.js';
import { Command } from '../../../Command.js';
import { DataTypes } from '../../../data-types/DataTypes.js';
import { getRequiredBinaryOperandTypesFromOtherOperandTypes } from
'../../operator-data-types/getRequiredBinaryOperandTypesFromOtherOperandTypes.js';
import { isNumber } from
'../../../../isNumber.js';
import { ParseTreeTokenType } from '../../../ParseTreeTokenType.js';
import { typePredicateMap } from './typePredicateMap.js';
await DataTypes.asyncInit();

export const commandsToOperator = new Map([
	['greater?', '>'],
	['greaterEqual?', '>='],
	['less?', '<'],
	['lessEqual?', '<=']
]);

const notTransparentTypes = new DataTypes('*');
for (const t of notTransparentTypes.types) {
	if (t.name === 'transparent')
		notTransparentTypes.types.delete(t);
}

function equal(operands, variableName, tokenTypesMap) {
	if (operands.length === 2) {
		const variableIndex = ArrayUtils.indexOfMatch(operands, t => t.type === ParseTreeTokenType.VARIABLE_READ &&
			t.val.toLowerCase() === variableName);
		if (variableIndex >= 0) {
			const otherOperand = operands[1 - variableIndex];
			return tokenTypesMap.get(otherOperand);
		}
	}
}

/*
symbol can be <, <=, >, >= but nothing else.
*/
function genericLessGreaterThan(symbol, operands, variableName, tokenTypesMap, tokenValuesMap) {
	if (operands.length === 2) {
		const variableIndex = ArrayUtils.indexOfMatch(operands, t => t.type === ParseTreeTokenType.VARIABLE_READ &&
			t.val.toLowerCase() === variableName);
		if (variableIndex >= 0) {
			const otherOperand = operands[1 - variableIndex];
			const otherOperandValue = tokenValuesMap.get(otherOperand);
			const useMax = (symbol[0] === '<') === (variableIndex === 0);
			if (isNumber(otherOperandValue)) {
				const attributeName = useMax ? 'max' : 'min';
				return new DataTypes(`num(${attributeName}=${otherOperandValue})`);
			}
			const otherOperandTypes = tokenTypesMap.get(otherOperand);
			if (otherOperandTypes !== undefined) {
				const otherOperandTypesStr = DataTypes.stringify(otherOperandTypes);
				const typesString = getRequiredBinaryOperandTypesFromOtherOperandTypes(symbol, otherOperandTypesStr);
				if (typesString !== undefined)
					return new DataTypes(typesString);
			}
		}
	}
}

function getTypesFromBinaryOperator(operatorToken, variableName, tokenTypesMap, tokenValuesMap) {
	const symbol = operatorToken.val;
	const operands = operatorToken.children;
	if (symbol === '=')
		return equal(operands, variableName, tokenTypesMap);
	if (['<', '<=', '>', '>='].indexOf(symbol) !== -1)
		return genericLessGreaterThan(symbol, operands, variableName, tokenTypesMap, tokenValuesMap);
	if (symbol === '<>') {
		const variableRead = operatorToken.children.filter(t =>
			t.type === ParseTreeTokenType.VARIABLE_READ &&
			t.val.toLowerCase() === variableName)[0];
		if (variableRead !== undefined) {
			const variableReadIndex = operatorToken.children.indexOf(variableRead);
			const otherOperand = operatorToken.children[1 - variableReadIndex];
			const otherOperandTypes = tokenTypesMap.get(otherOperand);
			if (otherOperandTypes !== undefined) {
				const str = DataTypes.stringify(otherOperandTypes);
				if (str === 'transparent')
					return notTransparentTypes;
			}
		}
	}
;
}

function handleAnd(andToken, variableName, tokenTypesMap, tokenValuesMap) {
	let result = undefined;
	for (let i = 0; i < andToken.children.length; i++) {
		const dataTypes = getSatisfyingDataTypes(andToken.children[i], variableName, tokenTypesMap, tokenValuesMap);
		if (dataTypes !== undefined) {
			if (result === undefined)
				result = dataTypes;
			else
				result.intersectWith(dataTypes);
		}
	}
	return result;
}

function handleOr(andToken, variableName, tokenTypesMap, tokenValuesMap) {
	let result = getSatisfyingDataTypes(andToken.children[0], variableName, tokenTypesMap, tokenValuesMap);
	if (result === undefined)
		return;
	for (let i = 1; i < andToken.children.length; i++) {
		const dataTypes = getSatisfyingDataTypes(andToken.children[i], variableName, tokenTypesMap, tokenValuesMap);
		if (dataTypes === undefined)
			return;
		else
			result.addTypes(dataTypes);
	}
	return result;
}

function getTypesFromParameterizedGroup(conditionToken, variableName,
tokenTypesMap, tokenValuesMap) {
	const info = Command.getCommandInfo(conditionToken.val);
	if (info !== undefined) {
		if (typePredicateMap.has(info.primaryName)) {
			const firstChild = conditionToken.children[0];
			if (conditionToken.children.length === 1 &&
			firstChild.type === ParseTreeTokenType.VARIABLE_READ &&
			firstChild.val.toLowerCase() === variableName)
				return new DataTypes(typePredicateMap.get(info.primaryName));
		}
		else if (info.primaryName === 'and')
			return handleAnd(conditionToken, variableName, tokenTypesMap, tokenValuesMap);
		else if (info.primaryName === 'or')
			return handleOr(conditionToken, variableName, tokenTypesMap, tokenValuesMap);
		else if (info.primaryName === 'equal?')
			return equal(conditionToken.children, variableName, tokenTypesMap, tokenValuesMap);
		else {
			const operatorSymbol = commandsToOperator.get(info.primaryName);
			if (operatorSymbol !== undefined) {
				return genericLessGreaterThan(operatorSymbol, conditionToken.children,
					variableName, tokenTypesMap, tokenValuesMap);
			}
		}
	}
}

export function getSatisfyingDataTypes(conditionToken, variableName, tokenTypesMap, tokenValuesMap) {
	if (typeof variableName !== 'string')
		throw new Error(`variableName must be a string.  Not: ${variableName}`);
	if (!(tokenTypesMap instanceof Map))
		throw new Error(`tokenTypesMap must be a Map but found ${tokenTypesMap}`);
	if (!(tokenValuesMap instanceof Map))
		throw new Error(`tokenValuesMap must be a Map but found ${tokenValuesMap}`);

	while (conditionToken.type === ParseTreeTokenType.CURVED_BRACKET_EXPRESSION &&
	conditionToken.children.length === 3)
		conditionToken = conditionToken.children[1];

	if (conditionToken.type === ParseTreeTokenType.BINARY_OPERATOR)
		return getTypesFromBinaryOperator(conditionToken, variableName, tokenTypesMap, tokenValuesMap);
	if (conditionToken.type === ParseTreeTokenType.PARAMETERIZED_GROUP)
		return getTypesFromParameterizedGroup(conditionToken, variableName, tokenTypesMap, tokenValuesMap);
	if (conditionToken.type === ParseTreeTokenType.VARIABLE_READ &&
	conditionToken.val.toLowerCase() === variableName)
		return new DataTypes('bool');
};