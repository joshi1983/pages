import { isBeginningProcedureBlock } from
'./processLearn.js';
import { isStrictIdentifier } from
'../isStrictIdentifier.js';
import { Token } from
'../../../../Token.js';

function isAssignmentOfInterest(tokens, i) {
	const token = tokens[i];
	if (token.s[0] !== ':')
		return false;
	if (token.s.length > 1 && !token.s.startsWith(':='))
		return false;

	const next = tokens[i + 1];
	if (token.s === ':') {
		if (next === undefined || next.lineIndex !== token.lineIndex ||
		next.colIndex - next.s.length !== token.colIndex)
			return false;

		if (next.s[0] !== '=')
			return false;
	}
	const prev = tokens[i - 1];
	if (prev === undefined || !isStrictIdentifier(prev.s))
		return false;

	return true;
}

export function processAssignments(tokens) {
	let openBracketStack = [];
	let procedureNestCount = 0;
	for (let i = 0; i < tokens.length; i++) {
		const token = tokens[i];
		if (token.s === '{') {
			openBracketStack.push(i);
			if (isBeginningProcedureBlock(tokens, i)) {
				procedureNestCount++;
			}
		}
		else if (token.s === '}') {
			const index = openBracketStack[openBracketStack.length - 1];
			if (isBeginningProcedureBlock(tokens, index)) {
				procedureNestCount--;
			}
			openBracketStack.pop();
		}
		else if (isAssignmentOfInterest(tokens, i)) {
			const leftVariableToken = tokens[i - 1];
			let commandName = 'make';
			/*
			I'm not sure if procedures in Lorincz Web Logo can assign to global variables.
			The use of "new" might be a way to declare new variables instead of just assigning to an existing variable.
			
			For now, I'll just use localmake for every assignment in a procedure.
			*/
			if (procedureNestCount > 0)
				commandName = 'localmake';
			const makeToken = new Token(commandName, leftVariableToken.colIndex, leftVariableToken.lineIndex);
			leftVariableToken.s = '"' + leftVariableToken.s;
			let numToRemove = 2;
			const token = tokens[i];
			const afterToken = tokens[i + 1];
			if (token.s === ':') {
				if (afterToken.s === '=')
					numToRemove++;
				else
					afterToken.s = afterToken.s.substring(1); // remove the leading '='.
			}
			const beforeVariable = tokens[i - 2];
			let spliceStartIndex = i - 1;
			if (beforeVariable !== undefined &&
			beforeVariable.s.toLowerCase() === 'new') {
				spliceStartIndex--;
				numToRemove++;
			}
			tokens.splice(spliceStartIndex, numToRemove, makeToken, leftVariableToken);
		}
	}
};