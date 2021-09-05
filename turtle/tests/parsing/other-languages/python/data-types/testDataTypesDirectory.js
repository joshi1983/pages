import { testDataTypeParsing } from
'./data-type-parsing/testDataTypeParsing.js';
import { testDataTypesParseAndStringify } from
'./testDataTypesParseAndStringify.js';
import { wrapAndCall } from
'../../../../helpers/wrapAndCall.js';

export function testDataTypesDirectory(logger) {
	wrapAndCall([
		testDataTypeParsing,
		testDataTypesParseAndStringify
	], logger);
};