import { getProcedureCodeFor } from
'./getProcedureCodeFor.js';
import { removeUnusedProceduresFromCode } from
'../../../../components/code-editor/code-fixer/fixers/code-removal/removeUnusedProceduresFromCode.js';
import { shouldInitialHeadingBeSetTo90 } from
'./shouldInitialHeadingBeSetTo90.js';
import { tokenAndCommentsToPreliminaryWebLogoCode } from
'./tokenAndCommentsToPreliminaryWebLogoCode.js';

export function tokenToWebLogoCode(token, comments, includeTemplateCode) {
	if (typeof includeTemplateCode !== 'boolean')
		throw new Error(`includeTemplateCode must be boolean.  Not: ${includeTemplateCode}`);

	let code = tokenAndCommentsToPreliminaryWebLogoCode(token, comments);
	if (includeTemplateCode) {
		let codeWithoutDependingProcedures = code;
		if (shouldInitialHeadingBeSetTo90(codeWithoutDependingProcedures))
			codeWithoutDependingProcedures = 'setHeading 90\n' + codeWithoutDependingProcedures;
		const procedures = getProcedureCodeFor(codeWithoutDependingProcedures);
		code = procedures + codeWithoutDependingProcedures;
	}

	return removeUnusedProceduresFromCode(code);
};