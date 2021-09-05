const replacementsMap = new Map([
	['{', '['],
	['}', ']']
]);

export function processBrackets(tokens) {
	for (let i = 0; i < tokens.length; i++) {
		const token = tokens[i];
		const s = token.s;
		const newS = replacementsMap.get(s);
		if (newS !== undefined) {
			token.s = newS;
		}
	}
};