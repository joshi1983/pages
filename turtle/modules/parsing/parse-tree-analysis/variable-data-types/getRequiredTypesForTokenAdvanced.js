import { getRequiredTypesForTokenBasic } from
'./getRequiredTypesForTokenBasic.js';
import { Command } from
'../../Command.js';
import { CommandDataTypes } from
'../CommandDataTypes.js';
import { DataTypes } from
'../../data-types/DataTypes.js';
import { getRequiredBinaryOperandTypesFromOtherOperandTypes } from
'../operator-data-types/getRequiredBinaryOperandTypesFromOtherOperandTypes.js';
import { ParseTreeTokenType } from
'../../ParseTreeTokenType.js';
await Command.asyncInit();

export const commandsNotToConstrain = new Set([
	'equal?', 'notEqual?'
]);

export function getRequiredFirstChildDataTypesForInvoke(invokeCall) {
	return 'cproc:' + (invokeCall.children.length - 1);
};

export function getRequiredTypesForTokenAdvanced(token, tokenTypesMap) {
	const parent = token.parentNode;
	if (parent !== null) {
		if (parent.type === ParseTreeTokenType.BINARY_OPERATOR) {
			if (parent.val === '=' || parent.val === '<>')
				return;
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
			const info = Command.getCommandInfo(commandName);
			if (info !== undefined && commandsNotToConstrain.has(info.primaryName))
				return;

			const parameterIndex = parent.children.indexOf(token);
			const requiredTypes = CommandDataTypes.getRequiredParameterTypes(commandName, parameterIndex,
			getTypesForParameter);
			if (requiredTypes !== undefined) {
				if (requiredTypes === 'cproc') {
					if (info.primaryName === 'invoke')
						return getRequiredFirstChildDataTypesForInvoke(parent);
				}
				return requiredTypes;
			}
		}
	}
	return getRequiredTypesForTokenBasic(token);
};