import { Command } from
'../../../Command.js';
import { ParseTreeTokenType } from
'../../../ParseTreeTokenType.js';
await Command.asyncInit();

function getElse(ifToken) {
	const next = ifToken.nextSibling;
	if (next !== null &&
	next.type === ParseTreeTokenType.LEAF &&
	next.val.toLowerCase() === 'else')
		return next;
	return null;
}

function getElseInstructionList(ifToken) {
	const elseToken = getElse(ifToken);
	if (elseToken === null)
		return null;

	const instructionList = elseToken.nextSibling;
	if (instructionList === null ||
	instructionList.type !== ParseTreeTokenType.LIST)
		return null;

	return instructionList;
}

function isOfInterest(call) {
	const info = Command.getCommandInfo(call.val);
	if (info === undefined || info.primaryName !== 'if')
		return false;
	
	const elseToken = getElse(call);
	if (elseToken === null)
		return false;

	const elseInstructionList = getElseInstructionList(call);
	if (elseInstructionList === null)
		return false;

	return true;
}

export function ifElseFixer(cachedParseTree, fixLogger) {
	const ifs = cachedParseTree.getTokensByType(ParseTreeTokenType.PARAMETERIZED_GROUP).
		filter(isOfInterest);
	ifs.forEach(function(ifToken) {
		const oldValue = ifToken.val;
		const elseToken = getElse(ifToken);
		const elseInstructionList = getElseInstructionList(ifToken);
		elseToken.remove();
		ifToken.val = 'ifelse';
		elseInstructionList.remove();
		ifToken.appendChild(elseInstructionList);
		cachedParseTree.tokenRemoved(elseToken);
		cachedParseTree.tokenValueChanged(ifToken, oldValue);
		fixLogger.log(`Replaced if .. [] else [] with ifelse command because that is how WebLogo's if-else statements are implemented.`, ifToken);
	});
	return ifs.length !== 0;
};