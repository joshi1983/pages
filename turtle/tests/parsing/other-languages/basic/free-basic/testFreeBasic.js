import { testIsLikelyFreeBasic } from
'./testIsLikelyFreeBasic.js';
import { wrapAndCall } from
'../../../../helpers/wrapAndCall.js';

export function testFreeBasic(logger) {
	return wrapAndCall([
		testIsLikelyFreeBasic
	], logger);
};