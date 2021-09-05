import { DataTypes } from '../../data-types/DataTypes.js';
import { getProcedureFromAnyTokenInProcedure } from './getProcedureFromAnyTokenInProcedure.js';
import { getTokenTypesAdvanced2, unwrapCurvedBracketExpressions } from
'./getTokenTypesAdvanced2.js';
import { ParseTreeTokenType } from '../../ParseTreeTokenType.js';
await DataTypes.asyncInit();

function getTypesFromVariableAssignmentScope(scope, token) {
	const conditionalRange = scope.getConditionalRangeAt(token);
	if (conditionalRange !== undefined)
		return conditionalRange.satisfyingDataTypes;
	if (scope.singleValue !== undefined)
		return DataTypes.getTypesCompatibleWithValue(scope.singleValue);
	if (scope.assignedTypes.isEmpty()) {
		if (scope.requiredTypes.isEmpty())
			return undefined;
		return scope.requiredTypes;
	}
	return scope.assignedTypes;
}

export function getTokenTypesAdvanced(token, variables, tokenToTypesMap) {
	if (token.type === ParseTreeTokenType.VARIABLE_READ) {
		const variable = variables.getVariableByName(token.val.toLowerCase());
		if (variable === undefined)
			return undefined;
		else {
			const procedure = getProcedureFromAnyTokenInProcedure(token);
			const scopes = variable.getScopesAt(token, procedure);
			if (scopes.length === 1) {
				return getTypesFromVariableAssignmentScope(scopes[0], token);
			}
			else if (scopes.length > 1) {
				// If every scope has the same data types, we can return that.
				const types = getTypesFromVariableAssignmentScope(scopes[0], token);
				for (let i = 1; i < scopes.length; i++) {
					const types2 = getTypesFromVariableAssignmentScope(scopes[i], token);
					if (!types2.equals(types))
						return; // disagreeing types so can't return.
				}
				return types;
			}
		}
	}
	else {
		const tokenValues = new Map();
		return getTokenTypesAdvanced2(token, tokenValues, tokenToTypesMap);
	}
};