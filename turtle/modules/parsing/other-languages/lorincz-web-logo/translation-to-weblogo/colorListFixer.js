import { Command } from
'../../../Command.js';
import { ParseTreeToken } from
'../../../ParseTreeToken.js';
import { ParseTreeTokenType } from
'../../../ParseTreeTokenType.js';

export const primaryNamesOfInterest = new Set([
	'setPenColor'
]);

const invalidParameterTokenTypes = new Set([
	ParseTreeTokenType.BOOLEAN_LITERAL,
	ParseTreeTokenType.LEAF,
	ParseTreeTokenType.LONG_STRING_LITERAL,
	ParseTreeTokenType.PROCEDURE_END_KEYWORD,
	ParseTreeTokenType.PROCEDURE_START_KEYWORD,
	ParseTreeTokenType.STRING_LITERAL
]);

function isPossibleParameter(token) {
	if (token === null)
		return false;

	if (invalidParameterTokenTypes.has(token.type))
		return false;
	return true;
}

function getNextParameterTokens(call) {
	const result = [];
	let tok = call.nextSibling;
	for (let i = 0; i < 2; i++) {
		if (isPossibleParameter(tok))
			result.push(tok);
		else
			break;

		tok = tok.nextSibling;
	}
	return result;
}

function isOfInterest(token) {
	const info = Command.getCommandInfo(token.val);
	if (info === undefined ||
	!primaryNamesOfInterest.has(info.primaryName))
		return false;

	const firstChild = token.children[0];
	if (firstChild === undefined ||
	firstChild.type === ParseTreeTokenType.LIST)
		return false;

	const twoParameters = getNextParameterTokens(token);
	return twoParameters.length === 2;
}

export function colorListFixer(cachedParseTree, fixLogger) {
	const calls = cachedParseTree.getTokensByType(ParseTreeTokenType.PARAMETERIZED_GROUP).
		filter(isOfInterest);
	calls.forEach(function(call) {
		const firstChild = call.children[0];
		const twoParameters = getNextParameterTokens(call);
		let colIndex = firstChild.colIndex;
		if (typeof firstChild.val === 'string')
			colIndex -= firstChild.val.length - 1;
		const listToken = new ParseTreeToken(null, null, firstChild.lineIndex, colIndex,
			ParseTreeTokenType.LIST);
		const openBracket = new ParseTreeToken('[', null, listToken.lineIndex, listToken.colIndex,
			ParseTreeTokenType.LEAF);
		listToken.appendChild(openBracket);
		call.replaceChild(firstChild, listToken);
		listToken.appendChild(firstChild);
		for (const parameter of twoParameters) {
			parameter.remove();
			listToken.appendChild(parameter);
		}
		const lastParameter = twoParameters[1];
		const closingBracket = new ParseTreeToken(']', null, lastParameter.lineIndex, lastParameter.colIndex,
			ParseTreeTokenType.LEAF);
		listToken.appendChild(closingBracket);
		cachedParseTree.tokensAdded([listToken, openBracket, closingBracket]);
		fixLogger.log(`Wrapped parameters in square brackets because that is how colors are represented in WebLogo`, call);
	});
	return calls.length !== 0;
};