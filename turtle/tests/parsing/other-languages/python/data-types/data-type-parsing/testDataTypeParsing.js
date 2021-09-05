import { testScanDataTypeString } from
'./testScanDataTypeString.js';
import { testValidateDataTypeString } from './testValidateDataTypeString.js';
import { wrapAndCall } from
'../../../../../helpers/wrapAndCall.js';

export function testDataTypeParsing(logger) {
	wrapAndCall([
		testScanDataTypeString,
		testValidateDataTypeString
	], logger);
};