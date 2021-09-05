import { ParseTreeTokenType } from '../../../../ParseTreeTokenType.js';

const goodParentTypes = new Set([
	ParseTreeTokenType.SLICE_OPERATOR,
	ParseTreeTokenType.SUBSCRIPT
]);

export function validateSliceOperator(token, parseLogger) {
	const children = token.children;
	if (children.length > 2)
		parseLogger.error(`Slice operator(:) should not have more than 2 children but found ${children.length}`, token);
	const parent = token.parentNode;
	if (!goodParentTypes.has(parent.type)) {
		parseLogger.error(`Slice operator(:) should not have a parent of type ${ParseTreeTokenType.getNameFor(parent.type)}`, token);
	}
};