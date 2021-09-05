import { createTokenFromToken } from './createTokenFromToken.js';
import { isCompleteToken } from './isCompleteToken.js';
import { mightBeDataValueToken } from './mightBeDataValueToken.js';
import { ParseTreeTokenType } from '../ParseTreeTokenType.js';

const typesExpectingCommas = new Set([
	ParseTreeTokenType.ARGUMENT_LIST,
	ParseTreeTokenType.COMMA_EXPRESSION,
	ParseTreeTokenType.DICTIONARY_LITERAL,
	ParseTreeTokenType.GLOBAL,
	ParseTreeTokenType.LIST_LITERAL,
	ParseTreeTokenType.TUPLE_LITERAL
]);

const goodPrevParentTypes = new Set([
	ParseTreeTokenType.CODE_BLOCK,
	ParseTreeTokenType.TREE_ROOT
]);

const badPreviousTypes = new Set([
	ParseTreeTokenType.BINARY_OPERATOR,
	ParseTreeTokenType.CODE_BLOCK,
	ParseTreeTokenType.COLON,
	ParseTreeTokenType.DEF,
	ParseTreeTokenType.DOT,
	ParseTreeTokenType.ELIF,
	ParseTreeTokenType.ELSE,
	ParseTreeTokenType.FOR_LOOP,
	ParseTreeTokenType.FUNCTION_CALL,
	ParseTreeTokenType.IDENTIFIER,
	ParseTreeTokenType.IF_STATEMENT,
	ParseTreeTokenType.LONG_STRING_LITERAL,
	ParseTreeTokenType.NUMBER_LITERAL,
	ParseTreeTokenType.SEMICOLON,
	ParseTreeTokenType.SLICE_OPERATOR,
	ParseTreeTokenType.STRING_LITERAL,
	ParseTreeTokenType.TREE_ROOT,
	ParseTreeTokenType.UNARY_OPERATOR,
	ParseTreeTokenType.WHILE_LOOP,
]);

function shouldAddCommaExpression(prev) {
	if (typesExpectingCommas.has(prev.type))
		return false;

	if (prev.type === ParseTreeTokenType.BINARY_OPERATOR)
		return false;

	const children = prev.children;
	if (children.length === 0)
		return false;
	const lastChild = children[children.length - 1];
	if (!mightBeDataValueToken(lastChild))
		return false;
	return true;
}

function isGoodPrevious(prev) {
	if (prev.parentNode === null)
		return true;
	
	if (!isCompleteToken(prev) &&
	!badPreviousTypes.has(prev.type))
		return true;

	const parent = prev.parentNode;
	if (badPreviousTypes.has(prev.type)) {
		if (!shouldAddCommaExpression(prev))
			return false;
		if (prev.type === ParseTreeTokenType.IDENTIFIER &&
		typesExpectingCommas.has(parent.type))
			return false;
	}

	if (typesExpectingCommas.has(prev.type))
		return true;

	if (goodPrevParentTypes.has(parent.type) &&
	shouldAddCommaExpression(prev))
		return true;

	return false;
}

function getGoodPrevious(prev) {
	let children = prev.children;
	if (!typesExpectingCommas.has(prev.type)) {
		while (children.length !== 0) {
			const last = children[children.length - 1];
			if (last.type === ParseTreeTokenType.DOT)
				break;
			if (shouldAddCommaExpression(last))
				return last;

			children = last.children;
		}
	}
	while (!isGoodPrevious(prev))
		prev = prev.parentNode;
	
	return prev;
}

export function processComma(prev, next) {
	prev = getGoodPrevious(prev);
	if (prev.type === ParseTreeTokenType.CURVED_BRACKET_EXPRESSION) {
		// A curved bracket expression can not have a comma as a direct child.
		// A tuple can.
		// For that reason, convert the curved bracket expression to a tuple literal.
		prev.type = ParseTreeTokenType.TUPLE_LITERAL;
	}
	if (shouldAddCommaExpression(prev)) {
		const newToken = createTokenFromToken(null, prev, ParseTreeTokenType.COMMA_EXPRESSION);
		const children = prev.children;
		const lastChild = children[children.length - 1];
		if (lastChild !== undefined) {
			prev.replaceChild(lastChild, newToken);
			newToken.appendChild(lastChild);
		}
		newToken.appendChild(next);
		prev.appendChild(newToken);
		return newToken;
	}
	prev.appendChild(next);
	return prev;
};