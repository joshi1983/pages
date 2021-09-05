import { testColours } from './testColours.js';
import { testColoursTXT } from './testColoursTXT.js';
import { testDataTypesDirectory } from './data-types/testDataTypesDirectory.js';
import { testIsLikelyPythonCode } from './testIsLikelyPythonCode.js';
import { testNewTranslationToWebLogo } from './new-translation-to-weblogo/testNewTranslationToWebLogo.js';
import { testOperatorsData } from './testOperatorsData.js';
import { testPackagesJSON } from './testPackagesJSON.js';
import { testParseTreeAnalysis } from './parse-tree-analysis/testParseTreeAnalysis.js';
import { testParseTreeTokenType } from './testParseTreeTokenType.js';
import { testParseWithParseTreeTokenTypes } from './testParseWithParseTreeTokenTypes.js';
import { testParsing } from './parsing/testParsing.js';
import { testPythonFunctions } from './testPythonFunctions.js';
import { testPythonOperators } from './testPythonOperators.js';
import { testPythonTurtleJSON } from './testPythonTurtleJSON.js';
import { testScanning } from './scanning/testScanning.js';
import { testTranslateAllExamples } from './testTranslateAllExamples.js';
import { wrapAndCall } from '../../../helpers/wrapAndCall.js';

export function testPython(logger) {
	wrapAndCall([
		testColours,
		testColoursTXT,
		testDataTypesDirectory,
		testIsLikelyPythonCode,
		testNewTranslationToWebLogo,
		testOperatorsData,
		testPackagesJSON,
		testParseTreeAnalysis,
		testParseTreeTokenType,
		testParseWithParseTreeTokenTypes,
		testParsing,
		testPythonFunctions,
		testPythonOperators,
		testPythonTurtleJSON,
		testScanning,
		testTranslateAllExamples
	], logger);
};