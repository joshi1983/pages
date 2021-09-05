import { isIdentifier } from
'../isIdentifier.js';
import { LorinczWebLogoCommands } from
'../../LorinczWebLogoCommands.js';
import { processBrackets } from './processBrackets.js';
import { Token } from
'../../../../Token.js';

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

export function isBeginningProcedureBlock(tokens, i) {
	for (let j = i - 1; j >= 0; j--) {
		const token = tokens[j];
		const s = token.s.toLowerCase();
		if (s === 'to')
			return true;
		else if (s === '{' || s === '}')
			return false;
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
};

function processOpenBracket(openBracketStack, tokens, token) {
	if (openBracketStack.length === 0)
		return; // we can't do anything.

	const index = openBracketStack[openBracketStack.length - 1];
	if (isBeginningProcedureBlock(tokens, index)) {
		tokens.splice(index, 1); // remove the corresponding {.
		if (token === undefined) {
			const last = tokens[tokens.length - 1];
			const token = new Token('end', 2, last.lineIndex + 1);
			tokens.push(token);
		}
		else
			token.s = 'end';
	}
	openBracketStack.pop();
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
			processOpenBracket(openBracketStack, tokens, token);
		}
	}
	// close erroneously unclosed brackets.
	while (openBracketStack.length !== 0) {
		processOpenBracket(openBracketStack, tokens);
	}
	processBrackets(tokens);
};