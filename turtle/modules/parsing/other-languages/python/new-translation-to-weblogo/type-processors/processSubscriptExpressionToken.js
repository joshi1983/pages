import { isAfterOrSame } from
'../../../../generic-parsing-utilities/isAfterOrSame.js';
import { isBeingRead } from './helpers/isBeingRead.js';
import { ParseTreeTokenType } from '../../ParseTreeTokenType.js';
import { processIndex } from './helpers/processIndex.js';
import { processListLiteralToken } from './processListLiteralToken.js';
import { processToken } from './processToken.js';

function processListExpression(subscriptExpressionToken, result, prefix, cachedParseTree, settings) {
	const listToken = subscriptExpressionToken.children[0];
	if (listToken.type === ParseTreeTokenType.IDENTIFIER)
		result.append(`${prefix}${listToken.val}`);
	else if (listToken.type === ParseTreeTokenType.LIST_LITERAL)
		processListLiteralToken(listToken, result, cachedParseTree, settings);
	else {
		// FIXME: handle other cases?  Are there any?
	}
}

function getToAndStepTokens(toIndexToken) {
	if (toIndexToken === null)
		return [null, null];

	let stepIndexToken = null;
	if (toIndexToken.val === ':') {
		if (toIndexToken.children.length > 1) {
			stepIndexToken = toIndexToken.children[1];
			toIndexToken = toIndexToken.children[0];
		}
		else if (toIndexToken.children.length === 1) {
			const child = toIndexToken.children[0];
			if (isAfterOrSame(toIndexToken, child))
				toIndexToken = child;
			else {
				toIndexToken = null;
				stepIndexToken = child;
			}
		}
		else
			toIndexToken = null;
	}
	if (toIndexToken !== null &&
	toIndexToken.type === ParseTreeTokenType.NUMBER_LITERAL && toIndexToken.val === '-1')
		toIndexToken = null; // -1 in Python means "end of list".  In other words, don't cut any part of the tail.
		// A null toIndexToken means the same here.

	return [toIndexToken, stepIndexToken];
}

function getSublistInfo(subscript) {
	const children = subscript.children.filter(t =>
		t.type !== ParseTreeTokenType.SQUARE_LEFT_BRACKET &&
		t.type !== ParseTreeTokenType.SQUARE_RIGHT_BRACKET);
	if (children.length !== 1)
		return; // indicate not to translate using WebLogo's sublist command.

	const firstChild = children[0];
	if (firstChild.val !== ':')
		return;

	if (firstChild.children.length === 1) {
		const operandChild = firstChild.children[0];
		let toIndexToken = null;
		let fromIndexToken = null;
		if (isAfterOrSame(firstChild, operandChild))
			fromIndexToken = operandChild;
		else
			toIndexToken = operandChild;

		let stepIndexToken;
		[toIndexToken, stepIndexToken] = getToAndStepTokens(toIndexToken);
		return {
			'fromIndexToken': fromIndexToken,
			'toIndexToken': toIndexToken,
			'stepIndexToken': stepIndexToken
		};
	}
	else if (firstChild.children.length === 2) {
		const fromIndexToken = firstChild.children[0];
		let toIndexToken = firstChild.children[1];
		let stepIndexToken = null;
		[toIndexToken, stepIndexToken] = getToAndStepTokens(toIndexToken);

		return {
			'fromIndexToken': fromIndexToken,
			'toIndexToken': toIndexToken,
			'stepIndexToken': stepIndexToken
		};
	}
}

function processToIndex(token, buffer, cachedParseTree, settings) {
	if (token.type === ParseTreeTokenType.NUMBER_LITERAL) {
		const val = parseFloat(token.val);
		if (!isNaN(val)) {
			buffer.append('' + (val + 1));
			return;
		}
	}
	buffer.append('1 + ');
	processToken(token, buffer, cachedParseTree, settings);
}

export function processSubscriptExpressionToken(token, result, cachedParseTree, settings) {
	const children = token.children;
	const subscriptToken = children[1];
	if (isBeingRead(token)) {
		const sublistInfo = getSublistInfo(token.children[1]);
		if (sublistInfo !== undefined) {
			if (sublistInfo.stepIndexToken !== null) {
				result.append(' pySlice ');
				processToken(token.children[0], result, cachedParseTree, settings);
				result.append(' ');
				/*if (sublistInfo.stepIndexToken !== null &&
				sublistInfo.stepIndexToken.type === ParseTreeTokenType.NUMBER_LITERAL) {
					const val = ;
				}*/
				for (const info of [
				[sublistInfo.fromIndexToken, 0],
				[sublistInfo.toIndexToken, -1],
				sublistInfo.stepIndexToken]) {
					let indexToken = info;
					let defaultVal;
					if (info instanceof Array && info.length === 2) {
						indexToken = info[0];
						defaultVal = info[1];
					}

					if (indexToken === null) {
						if (defaultVal !== undefined)
							result.append('' + defaultVal);
						else
							result.append('0');
					}
					else
						processToken(indexToken, result, cachedParseTree, settings);
					result.append(' ');
				}
				return;
			}
			result.append(' sublist ');
			processToken(token.children[0], result, cachedParseTree, settings);
			result.append(' ');
			if (sublistInfo.fromIndexToken === null)
				result.append('1');
			else
				processIndex(sublistInfo.fromIndexToken, result, cachedParseTree, settings);
			result.append(' ');
			if (sublistInfo.toIndexToken === null)
				result.append('0');
			else {
				processToIndex(sublistInfo.toIndexToken, result, cachedParseTree, settings);
			}
		}
		else {
			result.append(` item `);
			processIndex(subscriptToken, result, cachedParseTree, settings);
			processListExpression(token, result, ':', cachedParseTree, settings);
		}
	}
	else {
		result.append(' setItem ');
		processIndex(subscriptToken, result, cachedParseTree, settings);
		processListExpression(token, result, '"', cachedParseTree, settings);
	}
};
