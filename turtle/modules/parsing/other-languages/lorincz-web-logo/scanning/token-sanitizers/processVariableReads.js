import { Command } from
'../../../../Command.js';
import { isStrictIdentifier } from
'../isStrictIdentifier.js';
import { LorinczWebLogoCommands } from
'../../LorinczWebLogoCommands.js';
await Command.asyncInit();

function getAllProcedureNames(tokens) {
	const result = new Set();
	for (let i = 0; i < tokens.length; i++) {
		const token = tokens[i];
		const s = token.s.toLowerCase();
		if (s === 'to' || s === 'learn') {
			const nameToken = tokens[i + 1];
			if (nameToken !== undefined) {
				const name = nameToken.s.toLowerCase();
				if (isStrictIdentifier(name))
					result.add(name);
			}
		}
	}
	return result;
}

function shouldTreatAsVariableRead(procedureNames, tokens, i) {
	const token = tokens[i];
	const next = tokens[i + 1];
	if (next !== undefined) {
		if (next.s === ':=')
			return false; 
				// for example, x := 2
				// The x in that example is not being read from.  It is only assigned to.

		if (next.s === '(' && token.lineIndex === next.lineIndex)
			return false;
			// token likely a command or procedure call.
	}

	const s = token.s.toLowerCase();
	if (s === 'end')
		return false;
	const commandInfo = Command.getCommandInfo(s);
	if (commandInfo !== undefined)
		return false;
	if (!procedureNames.has(s) &&
	LorinczWebLogoCommands.getCommandInfo(s) === undefined &&
	isStrictIdentifier(s)) {
		return true;
	}
	return false;
}

export function processVariableReads(tokens) {
	const procedureNames = getAllProcedureNames(tokens);
	for (let i = 0; i < tokens.length; i++) {
		if (shouldTreatAsVariableRead(procedureNames, tokens, i)) {
			// convert Lorincz Web Logo variable read to WebLogo variable read.
			const token = tokens[i];
			token.s = ':' + token.s;
		}
	}
};