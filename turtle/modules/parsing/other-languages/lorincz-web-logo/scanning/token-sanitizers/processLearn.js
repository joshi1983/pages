import { isIdentifier } from
'../isIdentifier.js';
import { LorinczWebLogoCommands } from
'../../LorinczWebLogoCommands.js';
import { processBrackets } from './processBrackets.js';

function isLearnOfInterest(tokens, i) {
	const token = tokens[i];
	if (token === undefined ||
	token.s.toLowerCase() !== 'learn')
		return false;

	const next = tokens[i + 1];
	if (next === undefined)
		return false;

	return true;
}

function isBeginningProcedureBlock(tokens, i) {
	for (let j = i - 1; j >= 0; j--) {
		const token = tokens[j];
		const s = token.s.toLowerCase();
		if (s === 'to')
			return true;
		else if (s[0] === ':')
			continue;
		else if (isIdentifier(s)) {
			const prev = tokens[j - 1];
			if (prev === undefined)
				return false;
			if (prev.s.toLowerCase() !== 'to')
				return false;
			return true;
		}
	}
	return false;
}

export function processLearn(tokens) {
	const openBracketStack = [];
	for (let i = 0; i < tokens.length; i++) {
		const token = tokens[i];
		if (isLearnOfInterest(tokens, i)) {
			token.s = 'to';
			let j;
			for (j = i + 2; j < tokens.length; j++) {
				const jToken = tokens[j];
				if (jToken.lineIndex !== token.lineIndex ||
				!isIdentifier(jToken.s) ||
				LorinczWebLogoCommands.getCommandInfo(jToken.s) !== undefined)
					break;

				jToken.s = ':' + jToken.s; // convert to WebLogo's syntax for parameters.
			}
			i = j - 1;
		}
		else if (token.s === '{')
			openBracketStack.push(i);
		else if (token.s === '}') {
			const index = openBracketStack[openBracketStack.length - 1];
			if (Number.isInteger(index) &&
			isBeginningProcedureBlock(tokens, index)) {
				tokens.splice(index, 1); // remove the corresponding {.
				token.s = 'end';
			}
			openBracketStack.pop();
		}
	}
	processBrackets(tokens);
};