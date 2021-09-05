import { testIsLikelyUltimateBasic } from './testIsLikelyUltimateBasic.js';
import { wrapAndCall } from '../../../../helpers/wrapAndCall.js';

export function testUltimateBasic(logger) {
	wrapAndCall([
		testIsLikelyUltimateBasic
	], logger);
};