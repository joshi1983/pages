import { createTokenFromToken } from './createTokenFromToken.js';
import { mightBeDataValueToken } from './mightBeDataValueToken.js';
import { ParseTreeTokenType } from '../ParseTreeTokenType.js';

const noCodeBlockPreviousTypes = new Set([
	ParseTreeTokenType.CLASS,
	ParseTreeTokenType.CODE_BLOCK,
	ParseTreeTokenType.DICTIONARY_KEY_VALUE_PAIR,
	//ParseTreeTokenType.LIST_LITERAL,
	ParseTreeTokenType.SUBSCRIPT,
	ParseTreeTokenType.TREE_ROOT
]);

const badPreviousTypes = new Set([
	ParseTreeTokenType.COLON,
	ParseTreeTokenType.COMMA,
	ParseTreeTokenType.EXCEPT,
	ParseTreeTokenType.FINALLY,
	ParseTreeTokenType.IDENTIFIER,
	ParseTreeTokenType.SEMICOLON,
]);

function shouldBecomeSliceOperand(prev) {
	if (!mightBeDataValueToken(prev))
		return false;
	return true;
}

function shouldBecomeSliceOperator(prev) {
	return prev.type === ParseTreeTokenType.SUBSCRIPT ||
	(prev.type === ParseTreeTokenType.SLICE_OPERATOR &&
	prev.val === ':');
}

function shouldAddCodeBlock(prev) {
	if (noCodeBlockPreviousTypes.has(prev.type))
		return false;
	return true;
}

function getNewTokenType(prev) {
	if (shouldAddCodeBlock(prev))
		return ParseTreeTokenType.CODE_BLOCK;
	else if (prev.type === ParseTreeTokenType.CLASS)
		return ParseTreeTokenType.CLASS_BODY;
}

function isGoodPrevious(prev) {
	if (prev.parentNode === null)
		return true;
	if (badPreviousTypes.has(prev.type))
		return false;
	return true;
}

function getGoodPrevious(prev) {
	while (!isGoodPrevious(prev))
		prev = prev.parentNode;
	return prev;
}

export function processColon(prev, next) {
	prev = getGoodPrevious(prev);
	if (shouldBecomeSliceOperator(prev)) {
		next.type = ParseTreeTokenType.SLICE_OPERATOR;
		let leftOperand = prev;
		if (leftOperand.type !== ParseTreeTokenType.SLICE_OPERATOR &&
		leftOperand.children.length !== 0) {
			const lastChild = leftOperand.children[leftOperand.children.length - 1];
			if (mightBeDataValueToken(lastChild))
				leftOperand = lastChild;
		}
		if (shouldBecomeSliceOperand(leftOperand)) {
			const parent = leftOperand.parentNode;
			leftOperand.remove();
			next.appendChild(leftOperand);
			parent.appendChild(next);
		}
		else {
			prev.appendChild(next);
		}
		return next;
	}
	prev.appendChild(next);
	const newTokenType = getNewTokenType(prev);
	if (newTokenType !== undefined) {
		const newToken = createTokenFromToken(null, next, newTokenType);
		newToken.indentLevel = prev.indentLevel + 1;
		prev.appendChild(newToken);
		return newToken;
	}
	return prev;
};