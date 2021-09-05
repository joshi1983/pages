import { Command } from
'../../../../../modules/parsing/Command.js';
import { exceptionToString } from
'../../../../../modules/exceptionToString.js';
import { flatten } from
'../../../../../modules/parsing/generic-parsing-utilities/flatten.js';
import { getDescendentsOfType } from
'../../../../../modules/parsing/generic-parsing-utilities/getDescendentsOfType.js';
import { getRequiredTypesForVariableAtToken } from
'../../../../../modules/parsing/parse-tree-analysis/variable-data-types/variable-assignment-scopes/getRequiredTypesForVariableAtToken.js';
import { getTokenTypesBasic } from
'../../../../../modules/parsing/parse-tree-analysis/variable-data-types/getTokenTypesBasic.js';
import { getTokenValueBasic } from
'../../../../../modules/parsing/parse-tree-analysis/variable-data-types/getTokenValueBasic.js';
import { isInProcedure } from
'../../../../../modules/parsing/parse-tree-analysis/isInProcedure.js';
import { isInstructionList } from
'../../../../../modules/parsing/parse-tree-analysis/isInstructionList.js';
import { LogoParser } from
'../../../../../modules/parsing/LogoParser.js';
import { ParseTreeTokenType } from
'../../../../../modules/parsing/ParseTreeTokenType.js';
import { prefixWrapper } from
'../../../../helpers/prefixWrapper.js';
import { ProgressIndicator } from
'../../../../helpers/ProgressIndicator.js';
import { sleep } from
'../../../../../modules/sleep.js';
import { TestParseLogger } from
'../../../../helpers/TestParseLogger.js';
import { tokenToProcedure } from
'../../../../../modules/parsing/parse-tree-analysis/tokenToProcedure.js';
import { ZippedExamples } from
'../../../../../modules/file/file-load-example/ZippedExamples.js';
await ZippedExamples.asyncInit();
await Command.asyncInit();

function getAssignedVariableNamesBefore(token) {
	const parent = token.parentNode;
	if (!isInstructionList(parent))
		return [];

	const prev = token.previousSibling;
	if (prev === null) {
		const grandParent = parent.parentNode;
		if (grandParent !== null &&
		grandParent.type === ParseTreeTokenType.PROCEDURE_START_KEYWORD) {
			const procedure = tokenToProcedure(grandParent);
			return procedure.parameters;
		}
	}
	else if (prev.type === ParseTreeTokenType.PARAMETERIZED_GROUP) {
		const info = Command.getCommandInfo(prev.val);
		if (info !== undefined &&
		(info.primaryName === 'make' || info.primaryName === 'localmake')) {
			const firstChild = prev.children[0];
			if (firstChild.isStringLiteral())
				return [firstChild.val.toLowerCase()];
		}
	}
	return [];
}

function isOfInterest(token) {
	return getAssignedVariableNamesBefore(token).length > 0;
}

export async function testGetRequiredTypesForVariableAtTokenWithExamples(logger) {
	const filenames = ZippedExamples.getFilenames();
	const progressIndicator = new ProgressIndicator('testGetRequiredTypesForVariableAtTokenWithExamples');
	logger.indicators.push(progressIndicator);	
	for (let i = 0; i < filenames.length; i++) {
		const filename = filenames[i];
		const code = ZippedExamples.getContentForFilename(filename);
		const plogger = prefixWrapper(`Testing with filename ${filename}`, logger);
		const parseLogger = new TestParseLogger(plogger, code);
		const tree = LogoParser.getParseTree(code, parseLogger);
		if (tree !== undefined) {
			const testTokens = getDescendentsOfType(tree, ParseTreeTokenType.PARAMETERIZED_GROUP).
				filter(isOfInterest);
			const allTokens = flatten(tree);
			const tokenTypesMap = new Map();
			const tokenValuesMap = new Map();
			for (const token of allTokens) {
				const types = getTokenTypesBasic(token);
				if (types !== undefined)
					tokenTypesMap.set(token, types);

				const value = getTokenValueBasic(token);
				if (value !== undefined)
					tokenValuesMap.set(token, value);
			}

			try {
				for (const token of testTokens) {
					for (const variableName of getAssignedVariableNamesBefore(token)) {
						const mightBeGlobal = !isInProcedure(token);
						getRequiredTypesForVariableAtToken(variableName, token,
							mightBeGlobal, tokenTypesMap, tokenValuesMap);
					}
				}
			} catch (e) {
				console.error(e);
				plogger(`Failed with error ${exceptionToString(e)}.  See JavaScript console for details.`);
			}
		}
		if (i % 10 === 0) {
			progressIndicator.setProgressRatio(i / filenames.length);
			progressIndicator.setMessage(`${i} of ${filenames.length}`);
			await sleep(1);
		}
	}
	progressIndicator.completed();
};