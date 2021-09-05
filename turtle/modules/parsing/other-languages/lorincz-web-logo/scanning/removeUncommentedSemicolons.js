import { StringBuffer } from
'../../../../StringBuffer.js';

export function removeUncommentedSemicolons(code) {
	const result = new StringBuffer();
	let inComment = false;
	for (let i = 0; i < code.length; i++) {
		const ch = code[i];
		if (ch === '/' && code[i + 1] === '/') {
			if (!inComment) {
				result.append('; ');
				i++;
				inComment = true;
				continue;
			}
		}
		else if (ch === '#' && !inComment) {
			inComment = true;
			result.append(';');
			continue;
		}
		else if (ch === '\n')
			inComment = false;

		if (inComment || ch !== ';')
			result.append(ch);
		else
			result.append(' ');
	}
	return result.toString();
};