import { StringBuffer } from
'../../../../StringBuffer.js';

export function removeUncommentedSemicolons(code) {
	const result = new StringBuffer();
	let inComment = false;
	for (let i = 0; i < code.length; i++) {
		const ch = code[i];
		if (ch === '#' ||
		(ch === '/' && code[i + 1] === '/'))
			inComment = true;
		else if (ch === '\n')
			inComment = false;

		if (inComment || ch !== ';')
			result.append(ch);
	}
	return result.toString();
};