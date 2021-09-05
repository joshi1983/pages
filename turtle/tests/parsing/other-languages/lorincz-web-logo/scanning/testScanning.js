import { testIsIdentifier } from './testIsIdentifier.js';
import { testIsStrictIdentifier } from './testIsStrictIdentifier.js';
import { testScan } from './testScan.js';
import { wrapAndCall } from '../../../../helpers/wrapAndCall.js';

export function testScanning(logger) {
	wrapAndCall([
		testIsIdentifier,
		testIsStrictIdentifier,
		testScan,
	], logger);
};