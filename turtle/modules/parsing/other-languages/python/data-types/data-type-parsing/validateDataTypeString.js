import { DataTypes } from '../DataTypes.js';
import { DataTypeTokenType } from
'./DataTypeTokenType.js';
import { getDescendentsOfType } from
'../../../../generic-parsing-utilities/getDescendentsOfType.js';
import { isName } from './isName.js';
import { parseDataTypesFromTokens } from
'./parseDataTypeString.js';
import { scanDataTypeString } from './scanDataTypeString.js';
import { SetUtils } from
'../../../../../SetUtils.js';

const nameAttributesMap = new Map([
	['classInstance', ['className']]
]);
const attributeNameSet = new Set();
for (const [name, attributeNames] of nameAttributesMap) {
	SetUtils.addAll(attributeNameSet, attributeNames);
}

function genericBracketBalanced(brackets, scanTokens) {
	const openBracket = brackets[0];
	const closeBracket = brackets[1];
	let balanceFactor = 0;
	for (let i = 0; i < scanTokens.length; i++) {
		const token = scanTokens[i];
		if (token.s === openBracket)
			balanceFactor++;
		else if (token.s === closeBracket)
			balanceFactor--;
		if (balanceFactor < 0)
			return false;
	}
	return balanceFactor === 0;
}

function areAttributeBracketsBalanced(scanTokens) {
	return genericBracketBalanced('()', scanTokens);
}

function nameAlwaysBeforeOpenBracket(scanTokens) {
	for (let i = 0; i < scanTokens.length; i++) {
		const token = scanTokens[i];
		if (token.s === '(') {
			if (i === 0 || !isName(scanTokens[i - 1].s))
				return false;
		}
	}
	return true;
}

function equalNotInAttributeExpression(scanTokens) {
	let balanceFactor = 0;
	for (let i = 0; i < scanTokens.length; i++) {
		const token = scanTokens[i];
		if (token.s === '=' && balanceFactor === 0)
			return true;
		else if (token.s === '(')
			balanceFactor++;
		else if (token.s === ')')
			balanceFactor--;
		if (balanceFactor < 0)
			return false;
	}
	return false;
}

function improperPipeFound(scanTokens) {
	for (let i = 0; i < scanTokens.length; i++) {
		const token = scanTokens[i];
		if (token.s === '|') {
			if (i === 0 || i === scanTokens.length - 1)
				return true;
			const prev = scanTokens[i - 1];
			if (prev.s !== ')' && !isName(prev.s))
				return true;
		}
	}
	return false;
}

function isTypeName(s) {
	if (nameAttributesMap.has(s))
		return true;
	return DataTypes.explodedTypesArray.some(type => type.name === s);
}

function isAttributeName(s) {
	if (attributeNameSet.has(s))
		return true;

	for (const type of DataTypes.explodedTypesArray)
		if (type[s] !== undefined)
			return true;

	return false;
}

const invalidChars = '<>[]{}~!@#$%^&*;:"\',/-+';

export function validateDataTypeString(s) {
	if (s.indexOf(')(') !== -1)
		return 'An attributes expression must not be immediately after another attributes expression.  Found )(.';
	if (/\=[\)\(]/.test(s))
		return 'An = must be followed by a value.';
	if (/[\)\(]\=/.test(s))
		return 'An = must be after an attribute name.';
	if (s.indexOf('()') !== -1)
		return '() is not valid.  At least one attribute assignment must be specified in an attribute expression';
	if (/\s/.test(s))
		return 'No whitespaces allowed but found at least one';

	for (const ch of invalidChars) {
		if (s.indexOf(ch) !== -1)
			return `Invalid character found: ${ch}`;
	}

	let originalString = undefined;
	if (typeof s === 'string') {
		originalString = s;
		s = scanDataTypeString(s);
	}
	if (!areAttributeBracketsBalanced(s))
		return 'Attribute brackets() are out of balance';
	if (!nameAlwaysBeforeOpenBracket(s))
		return '( found without preceding name';
	if (equalNotInAttributeExpression(s))
		return '= must be in an attribute expression but found outside of any';
	if (improperPipeFound(s))
		return 'A | was found in an unexpected place';
	if (s instanceof Array) {
		for (let i = 0; i < s.length; i++) {
			const prev = s[i - 1];
			const part = s[i];
			const name = part.s;
			if (prev === undefined || prev.s !== '=') {
				if (isName(name) &&
				(!isTypeName(name) && !isAttributeName(name))) {
					return `Invalid name ${name}`;
				}
			}
		}
		const tree = parseDataTypesFromTokens(s);
		for (const nameToken of tree.children) {
			const attributeNames = nameAttributesMap.get(nameToken.val);
			if (nameToken.children.length === 0) {
				if (attributeNames !== undefined)
					return `Attributes expected for type name ${nameToken.val}`;
			}
			else {
				if (attributeNames === undefined)
					return `No attributes expected for type name ${nameToken.val}`;
				else {
					const attributesToken = nameToken.children[0];
					for (const assignment of attributesToken.children) {
						if (assignment.type !== DataTypeTokenType.ASSIGNMENT) {
							let details = '';
							if (typeof assignment.val === 'string')
								details = ` near attribute name ${assignment.val}`;
							return `Invalid attribute assignment found for type name ${nameToken.val}${details}`;
						}
					}
				}
			}
		}
		const assignments = getDescendentsOfType(tree, DataTypeTokenType.ASSIGNMENT);
		for (const assignment of assignments) {
			const children = assignment.children;
			if (children.length === 1)
				return `An attribute value is expected for ${children[0].val} but none was found`;
		}
	}
};