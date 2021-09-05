import { getRequiredTypesForTokenBasic } from
'./getRequiredTypesForTokenBasic.js';
import { CommandDataTypes } from
'../CommandDataTypes.js';
import { DataTypes } from
'../../data-types/DataTypes.js';
import { getRequiredBinaryOperandTypesFromOtherOperandTypes } from
'../operator-data-types/getRequiredBinaryOperandTypesFromOtherOperandTypes.js';
import { ParseTreeTokenType } from
'../../ParseTreeTokenType.js';

export function getRequiredTypesForTokenAdvanced(token, tokenTypesMap) {
	if (tokenTypesMap.size !== 0) {
		const parent = token.parentNode;
		if (parent.type === ParseTreeTokenType.BINARY_OPERATOR) {
			if (parent.children.length === 2) {
				const operandIndex = parent.children.indexOf(token);
				const otherOperand = parent.children[1 - operandIndex];
				const otherOperandTypes = tokenTypesMap.get(otherOperand);
				if (otherOperandTypes !== undefined) {
					const otherOperandTypesStr = DataTypes.stringify(otherOperandTypes);
					return getRequiredBinaryOperandTypesFromOtherOperandTypes(parent.val, otherOperandTypesStr);
				}
			}
		}
		else if (parent.type === ParseTreeTokenType.PARAMETERIZED_GROUP) {
			function getTypesForParameter(childIndex) {
				const token_ = parent.children[childIndex];
				const types = tokenTypesMap.get(token_);
				if (typeof types === 'object')
					return DataTypes.stringify(types);
				return types;
			}

			const commandName = parent.val;
			const parameterIndex = parent.children.indexOf(token);
			const requiredTypes = CommandDataTypes.getRequiredParameterTypes(commandName, parameterIndex,
			getTypesForParameter);
			if (requiredTypes !== undefined)
				return requiredTypes;
		}
	}
	return getRequiredTypesForTokenBasic(token);
};