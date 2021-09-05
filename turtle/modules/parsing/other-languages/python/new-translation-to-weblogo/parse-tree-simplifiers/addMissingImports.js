import { getDescendentsOfType } from
'../../../../generic-parsing-utilities/getDescendentsOfType.js';
import { getDescendentsOfTypes } from
'../../../../generic-parsing-utilities/getDescendentsOfTypes.js';
import { isMatchingAParameter } from
'../../parsing/parse-tree-analysis/isMatchingAParameter.js';
import { ParseTreeToken } from
'../../../../generic-parsing-utilities/ParseTreeToken.js';
import { ParseTreeTokenType } from
'../../ParseTreeTokenType.js';
import { PythonFunctions } from
'../../PythonFunctions.js';
import { SetUtils } from
'../../../../../SetUtils.js';

function getPackageNameFromCall(call) {
	const children = call.children;
	if (children.length !== 0 && call.type === ParseTreeTokenType.IDENTIFIER) {
		return call.val;
	}
	else {
		const functionName = call.val;
		const info = PythonFunctions.getFunctionInfoByNameOnly(functionName);
		const candidatePackageNames = Array.from(info.keys()).
			filter(className => PythonFunctions.getPackageInfo(className) !== undefined);
		if (candidatePackageNames.length === 1)
			return candidatePackageNames[0];
	}
}

function importToPackageName(importToken) {
	const children = importToken.children;
	if (children.length < 2)
		return;
	
	const second = children[1];
	if (second.type === ParseTreeTokenType.IDENTIFIER &&
	second.children.length === 0)
		return second.val; // for example: from math import *
}

function isCallOfInterest(definedFunctions) {
	return function(token) {
		const parent = token.parentNode;
		if (parent.type === ParseTreeTokenType.DOT ||
		parent.type === ParseTreeTokenType.IMPORT)
			return false;

		if (isMatchingAParameter(token, token.val))
			return false;

		const children = token.children;
		if (children.length === 1 &&
		token.type === ParseTreeTokenType.IDENTIFIER) {
			const child = children[0];
			if (child.type !== ParseTreeTokenType.DOT ||
			child.children.length !== 1)
				return false;

			const grandChild = child.children[0];
			if (grandChild.type !== ParseTreeTokenType.IDENTIFIER &&
			grandChild.type !== ParseTreeTokenType.FUNCTION_CALL &&
			grandChild.children.length === 0)
				return false;

			if (definedFunctions.has(grandChild.val))
				return false;

			if (PythonFunctions.getFunctionInfoByNameOnly(grandChild.val) === undefined)
				return false;

			if (PythonFunctions.getPackageInfo(token.val) === undefined)
				return false; // if the potential package name isn't recognized,
				// we're not interested.
		}
		else {
			if (PythonFunctions.getFunctionInfoByNameOnly(token.val) === undefined)
				return false;

			if (definedFunctions.has(token.val))
				return false;
		}
		return true;
	}
}

function isFunctionDefinitionOfInterest(definition) {
	const children = definition.children;
	if (children.length < 2)
		return false;

	const nameToken = children[1];
	if (nameToken.type !== ParseTreeTokenType.IDENTIFIER ||
	nameToken.children.length !== 0)
		return false;

	return PythonFunctions.getFunctionInfoByNameOnly(nameToken.val) !== undefined;
}

function shouldAddPackageNameForCall(callToken) {
	const parent = callToken.parentNode;
	if (parent.type === ParseTreeTokenType.DOT)
		return false;
	const child = callToken.children[0];
	if (child === undefined || child.type === ParseTreeTokenType.ARGUMENT_LIST)
		return true;

	return false;
}

export function addMissingImports(root) {
	const imports = getDescendentsOfType(root, ParseTreeTokenType.IMPORT);
	const importedPackageNames = new Set(imports.map(importToPackageName).
		filter(name => typeof name === 'string'));
		
	const excludedNames = new Set(getDescendentsOfType(root, ParseTreeTokenType.FUNCTION_DEFINITION).
		filter(isFunctionDefinitionOfInterest).map(def => def.children[1].val));
	const classNames = new Set(getDescendentsOfType(root, ParseTreeTokenType.CLASS).
		filter(classToken => classToken.children.length > 1).
		map(classToken => classToken.children[0].val));
	SetUtils.addAll(excludedNames, classNames);
	
	const variableNames = new Set(getDescendentsOfType(root, ParseTreeTokenType.IDENTIFIER).
		filter(token => token.children.length === 0 &&
			token.parentNode.type === ParseTreeTokenType.ASSIGNMENT_OPERATOR &&
			token.parentNode.children[0] === token).
		map(token => token.val));
	SetUtils.addAll(excludedNames, variableNames);

	const calls = getDescendentsOfTypes(root, [
		ParseTreeTokenType.FUNCTION_CALL,
		ParseTreeTokenType.IDENTIFIER
	]).filter(isCallOfInterest(excludedNames));
	const packageNamesAdded = new Set();
	for (const call of calls) {
		const packageName = getPackageNameFromCall(call);
		if (packageName !== undefined &&
		!importedPackageNames.has(packageName) &&
		!classNames.has(packageName)) {
			if (!packageNamesAdded.has(packageName)) {
				packageNamesAdded.add(packageName);
				// insert the equivalent of: import packageName
				const importToken = new ParseTreeToken(null, 0, 0, ParseTreeTokenType.IMPORT);
				const childlessImportToken = new ParseTreeToken('import', 0, 0, ParseTreeTokenType.IMPORT);
				const packageNameToken = new ParseTreeToken(packageName, 0, 1, ParseTreeTokenType.IDENTIFIER);
				importToken.appendChild(childlessImportToken);
				importToken.appendChild(packageNameToken);
				root.insertAsFirstChild(importToken);
			}
			if (shouldAddPackageNameForCall(call)) {
				const dotToken = new ParseTreeToken('.', call.lineIndex, call.colIndex,
					ParseTreeTokenType.DOT);
				const packageNameToken = new ParseTreeToken(packageName, call.lineIndex, call.colIndex,
					ParseTreeTokenType.IDENTIFIER);
				packageNameToken.appendChild(dotToken);
				call.parentNode.replaceChild(call, packageNameToken);
				call.remove();
				dotToken.appendChild(call);
			}
		}
	}
	return packageNamesAdded.size !== 0;
};