import { getContentFromReferenceArray } from '../getContentFromReferenceArray.js';

let ultimateBasicExamples = await getContentFromReferenceArray('tests/data/basic/ultimate-basic/index.json');

function naiveRemoveComments(code) {
	const lines = code.split('\n');
	const linesWithoutComments = [];
	for (const line of lines) {
		let lineWithoutComment = line;
		const index = lineWithoutComment.indexOf('#');
		if (index !== -1)
			lineWithoutComment = lineWithoutComment.substring(0, index);
		linesWithoutComments.push(lineWithoutComment);
	}
	return linesWithoutComments.join('\n');
}

const newExamples = ultimateBasicExamples.slice();
for (const example of ultimateBasicExamples) {
	const trimmedCode = naiveRemoveComments(example);
	newExamples.push(trimmedCode);
}

ultimateBasicExamples = newExamples;

export { ultimateBasicExamples };