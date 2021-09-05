import { CachedParseTree } from '../parse-tree-analysis/CachedParseTree.js';
import { CommentDumpingStringBuffer } from
'../../../generic-parsing-utilities/CommentDumpingStringBuffer.js';
import { getIdentifierTranslationMap } from './getIdentifierTranslationMap.js';
import { getProcedureCodeFor } from
'./getProcedureCodeFor.js';
import { processSingleLineCommentToken } from
'./type-processors/processSingleLineCommentToken.js';
import { processToken } from './type-processors/processToken.js';
import { removeUnusedProceduresFromCode } from
'../../../../components/code-editor/code-fixer/fixers/code-removal/removeUnusedProceduresFromCode.js';
import { shouldInitialHeadingBeSetTo90 } from
'./shouldInitialHeadingBeSetTo90.js';

export function tokenToWebLogoCode(token, comments, includeTemplateCode) {
	if (!(comments instanceof Array))
		throw new Error(`comments must be an Array.  Not: ${comments}`);
	if (typeof includeTemplateCode !== 'boolean')
		throw new Error(`includeTemplateCode must be boolean.  Not: ${includeTemplateCode}`);
	const result = new CommentDumpingStringBuffer(comments, processSingleLineCommentToken);
	const cachedParseTree = new CachedParseTree(token);

	if (token.children.length > 0)
		result.processCommentsUpToToken(token.children[0]);
	const settings = {
		'identifierToWebLogo': getIdentifierTranslationMap(cachedParseTree)
	};
	processToken(token, result, cachedParseTree, settings);

	result.processAllRemainingComments();

	let code;
	if (includeTemplateCode) {
		let codeWithoutDependingProcedures = result.toString();
		if (shouldInitialHeadingBeSetTo90(codeWithoutDependingProcedures))
			codeWithoutDependingProcedures = 'setHeading 90\n' + codeWithoutDependingProcedures;
		const procedures = getProcedureCodeFor(codeWithoutDependingProcedures);
		code = procedures + codeWithoutDependingProcedures;
	}
	else
		code = result.toString().trim();

	return removeUnusedProceduresFromCode(code);
};