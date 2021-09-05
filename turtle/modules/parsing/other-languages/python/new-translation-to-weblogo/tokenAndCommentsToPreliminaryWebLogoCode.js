import { CachedParseTree } from '../parse-tree-analysis/CachedParseTree.js';
import { CommentDumpingStringBuffer } from
'../../../generic-parsing-utilities/CommentDumpingStringBuffer.js';
import { getIdentifierTranslationMap } from './getIdentifierTranslationMap.js';
import { processSingleLineCommentToken } from
'./type-processors/processSingleLineCommentToken.js';
import { processToken } from './type-processors/processToken.js';

export function tokenAndCommentsToPreliminaryWebLogoCode(
token, comments) {
	if (!(comments instanceof Array))
		throw new Error(`comments must be an Array.  Not: ${comments}`);
	const result = new CommentDumpingStringBuffer(comments, processSingleLineCommentToken);
	const cachedParseTree = new CachedParseTree(token);

	if (token.children.length > 0)
		result.processCommentsUpToToken(token.children[0]);
	const settings = {
		'identifierToWebLogo': getIdentifierTranslationMap(cachedParseTree)
	};
	processToken(token, result, cachedParseTree, settings);

	result.processAllRemainingComments();
	return result.toString();
};