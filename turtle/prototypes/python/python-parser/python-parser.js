import { analyzeQuality } from
'../../../modules/parsing/other-languages/python/parsing/parse-tree-analysis/validation/analyzeQuality.js';
import { analyzeTokenDataTypes } from
'../../../modules/parsing/other-languages/python/parse-tree-analysis/variable-data-types/analyzeTokenDataTypes.js';
import { CachedParseTree } from
'../../../modules/parsing/other-languages/python/parse-tree-analysis/CachedParseTree.js';
import { DataTypes } from
'../../../modules/parsing/other-languages/python/data-types/DataTypes.js';
import { initGenericParsing } from '../../helpers/initGenericParsing.js';
import { newTranslatePythonCodeToWebLogo } from
'../../../modules/parsing/other-languages/python/newTranslatePythonCodeToWebLogo.js';
import { parse } from
'../../../modules/parsing/other-languages/python/parsing/parse.js';
import { ParseTreeTokenType } from
'../../../modules/parsing/other-languages/python/ParseTreeTokenType.js';
import { ready } from '../../../modules/ready.js';
import { simplifyParseTree } from
'../../../modules/parsing/other-languages/python/new-translation-to-weblogo/parse-tree-simplifiers/simplifyParseTree.js';

let pythonCode;
pythonCode = `for _ in range(4):
	print(_)

print("after loop and printing 1 time")`;

let sanitizeScanTokens, latestParseTree, latestCachedParseTree;
let tokenTypesContainer, tokenTypes, tokenTypesLineNumber;
let previousLineNumber;
let simplifyParseTreeCheckbox;

function parseWithSanitizationCheckValue(code) {
	let parseResult;

	if (sanitizeScanTokens === undefined)
		parseResult = parse(code);
	else
		parseResult = parse(code, sanitizeScanTokens.checked);

	if (simplifyParseTreeCheckbox !== undefined &&
	simplifyParseTreeCheckbox.checked)
		simplifyParseTree(parseResult.root);

	latestParseTree = parseResult.root;
	latestCachedParseTree = undefined;
	if (previousLineNumber !== undefined)
		showTokenDataTypesForLine(previousLineNumber);

	return parseResult;
}

function showTokenDataTypesForLine(line) {
	if (Number.isInteger(line) === false)
		throw new Error(`line must be an integer but line=${line}`);

	if (latestParseTree !== undefined) {
		if (latestCachedParseTree === undefined) {
			latestCachedParseTree = new CachedParseTree(latestParseTree);
			tokenTypes = analyzeTokenDataTypes(latestCachedParseTree, latestCachedParseTree.getTokenValues());
		}
		tokenTypesLineNumber.innerText = `Data Types for Line: ${line}`;
		const tokensOnLine = Array.from(tokenTypes.keys()).filter(t => t.lineIndex === line);
		tokenTypesContainer.innerText = '';
		for (const token of tokensOnLine) {
			const tokenDiv = document.createElement('div');
			const tokenDescription = document.createElement('div');
			tokenDescription.innerText = `val=${token.val}, colIndex=${token.colIndex}, type=${ParseTreeTokenType.getNameFor(token.type)}`;
			const typesDescription = document.createElement('div');
			typesDescription.innerText = '' + DataTypes.stringify(tokenTypes.get(token));
			tokenDiv.appendChild(tokenDescription);
			tokenDiv.appendChild(typesDescription);
			tokenTypesContainer.appendChild(tokenDiv);
		}
	}
}

function bindLineNumberChange() {
	const input = document.getElementById('input');
	let pos;

	function posToLineNumber(pos) {
		const lines = input.value.split('\n');
		let i = 0;
		for (; pos > 0 && i < lines.length; i++) {
			const line = lines[i];
			pos -= line.length + 1;
		}
		if (pos < 0)
			return i - 1;
		return i;
	}

	function checkLineNumber() {
		const newPos = input.selectionStart;
		if (newPos !== pos) {
			pos = newPos;
			const lineNumber = posToLineNumber(pos);
			if (previousLineNumber !== lineNumber) {
				showTokenDataTypesForLine(lineNumber);
				previousLineNumber = lineNumber;
			}
		}
	}

	// adapted from: 
	// https://stackoverflow.com/questions/53999384/javascript-execute-when-textarea-caret-is-moved
	for (const key of ['cut', 'keydown', 'keypress', 'keyup',
	'input', 'mousedown', 'mousemove',
	'paste', 'select', 'selectstart', 'touchstart'])
		input.addEventListener(key, checkLineNumber);

}

const genericInfo = initGenericParsing(ParseTreeTokenType, parseWithSanitizationCheckValue, pythonCode, 
	analyzeQuality, undefined, newTranslatePythonCodeToWebLogo);
	
function init() {
	sanitizeScanTokens = document.getElementById('sanitizeScanTokens');
	simplifyParseTreeCheckbox = document.getElementById('simplifyParseTree');
	sanitizeScanTokens.addEventListener('input', genericInfo.refreshOutputs);
	simplifyParseTreeCheckbox.addEventListener('input', genericInfo.refreshOutputs);
	tokenTypesContainer = document.getElementById('token-types');
	tokenTypesLineNumber = document.getElementById('token-types-line-index');
	bindLineNumberChange();
}

ready(init);