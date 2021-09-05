import { DataTypeTokenType } from
'./DataTypeTokenType.js';

// token.type should be DataTypeTokenType.NAME.
// The token should represent something like classInstance(className=x).
export function getAttributesFromToken(token) {
	const result = {};
	const attributesExpressions = token.children.
		filter(t => t.type === DataTypeTokenType.ATTRIBUTES_EXPRESSION);
	if (attributesExpressions.length === 1) {
		const attributesExpression = attributesExpressions[0];
		for (const assignment of attributesExpression.children) {
			if (assignment.type === DataTypeTokenType.ASSIGNMENT &&
			assignment.children.length >= 2) {
				const prev = assignment.children[0];
				const after = assignment.children[1];
				result[prev.val] = after.val;
			}
			else if (assignment.type === DataTypeTokenType.NAME)
				result[assignment.val] = null;
		}
	}
	return result;
}