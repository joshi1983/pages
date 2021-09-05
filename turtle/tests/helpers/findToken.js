import { CachedParseTree } from '../../modules/parsing/parse-tree-analysis/CachedParseTree.js';
import { ParseTreeTokenType } from '../../modules/parsing/ParseTreeTokenType.js';

function hasGrandChildVal(token, grandChildVal) {
	for (const child of token.children) {
		for (const grandChild of child.children)
			if (grandChild.val === grandChildVal)
				return true;
	}
	return false;
}

export function findToken(filterInfo, tokens, logger) {
	if (typeof filterInfo !== 'object' ||
	filterInfo === null || filterInfo instanceof Array || filterInfo instanceof Set)
		throw new Error('filterInfo must be an object.  Not: ' + filterInfo);
	if (tokens instanceof CachedParseTree)
		tokens = tokens.getAllTokens();
	if (tokens instanceof Set)
		tokens = Array.from(tokens);
	if (!(tokens instanceof Array))
		throw new Error('tokens must be an Array.  Not: ' + tokens);
	if (typeof logger !== 'function')
		throw new Error('logger must be a function');

	const matches = tokens.filter(function(token) {
		if (filterInfo.val !== undefined && filterInfo.val !== token.val)
			return false;
		if (filterInfo.type !== undefined && filterInfo.type !== token.type)
			return false;
		if (filterInfo.childrenIndex !== undefined) {
			if (token.parentNode === null)
				return false; // can't get a child index if parent is null.
				// parentNode !== null is implied if childIndex is specified

			const childIndex = token.parentNode.children.indexOf(token);
			if (childIndex !== filterInfo.childrenIndex)
				return false;
		}
		if (filterInfo.hasNextSiblingVal !== undefined) {
			const next = token.nextSibling === undefined ? token.nextSibling : token.getNextSibling();
			if (next === null ||
				next.val !== filterInfo.hasNextSiblingVal)
				return false;
		}
		if (filterInfo.hasParentVal !== undefined &&
		(token.parentNode === null || token.parentNode.val !== filterInfo.hasParentVal))
			return false;
		if (filterInfo.hasParentType !== undefined &&
		(token.parentNode === null ||
		token.parentNode.type !== filterInfo.hasParentType))
			return false;
		if (filterInfo.hasGrandParentVal !== undefined &&
		(token.parentNode === null || token.parentNode.parentNode === null ||
		token.parentNode.parentNode.val !== filterInfo.hasGrandParentVal))
			return false;
		if (filterInfo.childrenLength !== undefined && (token.children.length !== filterInfo.childrenLength))
			return false;
		if (filterInfo.hasGrandChildVal !== undefined) {
			if (!hasGrandChildVal(token, filterInfo.hasGrandChildVal))
				return false;
		}
		if (filterInfo.hasChildVal !== undefined) {
			if (!token.children.some(function(childToken) {
				return childToken.val === filterInfo.hasChildVal;
			}))
				return false;
		}
		return true;
	});
	if (matches.length !== 1) {
		const type = filterInfo.type;
		delete filterInfo.type;
		let filterDescription = JSON.stringify(filterInfo);
		if (type !== undefined)
			filterDescription += `, type=${ParseTreeTokenType.getNameFor(type)}`;
		logger(`Expected 1 matched token but found ${matches.length}.  filterInfo = ${filterDescription}`);
	}
	else
		return matches[0];
};