import { testGetRequiredBinaryOperandTypesFromOtherOperandTypes } from
'./testGetRequiredBinaryOperandTypesFromOtherOperandTypes.js';
import { testGetReturnDataTypesFromInputs } from
'./testGetReturnDataTypesFromInputs.js';
import { wrapAndCall } from '../../../helpers/wrapAndCall.js';

export function testOperatorDataTypes(logger) {
	wrapAndCall([
		testGetRequiredBinaryOperandTypesFromOtherOperandTypes,
		testGetReturnDataTypesFromInputs,
	], logger);
};