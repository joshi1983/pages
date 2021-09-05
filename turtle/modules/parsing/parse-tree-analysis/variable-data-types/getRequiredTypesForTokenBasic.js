import { Command } from '../../Command.js';
import { ForLoops } from
'../ForLoops.js';
import { getRequiredFirstChildDataTypesForInvoke } from
'./getRequiredTypesForTokenAdvanced.js';
import { Operators } from '../../Operators.js';
import { ParseTreeTokenType } from '../../ParseTreeTokenType.js';
await Command.asyncInit();
await Operators.asyncInit();

export function getRequiredTypesForTokenBasic(token) {
	const parentToken = token.parentNode;
	const index = parentToken.children.indexOf(token);
	if (parentToken.type === ParseTreeTokenType.PARAMETERIZED_GROUP) {
		const info = Command.getCommandInfo(parentToken.val);
		if (info === undefined)
			return;
		if (index >= info.args.length)
			return;
		const argInfo = info.args[index];
		const result = argInfo.types;
		if (result === 'cproc') {
			if (info.primaryName === 'invoke')
				return getRequiredFirstChildDataTypesForInvoke(parentToken);
		}
		return result;
	}
	else if (parentToken.type === ParseTreeTokenType.BINARY_OPERATOR) {
		const info = Operators.getOperatorInfo(parentToken.val);
		return Operators.getParameterTypes(info, index);
	}
	else if (parentToken.type === ParseTreeTokenType.UNARY_OPERATOR) {
		const info = Operators.getOperatorInfo(parentToken.val);
		return info.unary.arg;
	}
	else if (parentToken.type === ParseTreeTokenType.LIST) {
		const grandParent = parentToken.parentNode;
		if (grandParent !== undefined &&
		grandParent.children[0] === parentToken &&
		ForLoops.isAForLoopToken(grandParent)) {
			const forSettingsIndex = parentToken.children.filter(c => !c.isBracket()).indexOf(token);
			if (forSettingsIndex > 0 && forSettingsIndex < 4)
				return 'num';
		}
	}
};