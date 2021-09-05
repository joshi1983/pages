import { processAbsCall } from './processAbsCall.js';
import { processAppendCall } from './processAppendCall.js';
import { processCircleCall } from './processCircleCall.js';
import { processColorCall } from './processColorCall.js';
import { processDegreesCall } from './processDegreesCall.js';
import { processDictCall } from './processDictCall.js';
import { processDotCall } from './processDotCall.js';
import { processInputCall } from './processInputCall.js';
import { processLinspace } from './processLinspace.js';
import { processOnes } from './processOnes.js';
import { processPenCall } from './processPenCall.js';
import { processRadiansCall } from './processRadiansCall.js';
import { processSetHeadingCall } from './processSetHeadingCall.js';
import { processWrite } from './processWrite.js';
import { processZeros } from './processZeros.js';

const nameToFunctionMap = new Map([
	['abs', processAbsCall],
	['append', processAppendCall],
	['circle', processCircleCall],
	['color', processColorCall],
	['degrees', processDegreesCall],
	['dict', processDictCall],
	['dot', processDotCall],
	['input', processInputCall],
	['linspace', processLinspace],
	['ones', processOnes],
	['pen', processPenCall],
	['radians', processRadiansCall],
	['seth', processSetHeadingCall],
	['setheading', processSetHeadingCall],
	['write', processWrite],
	['zeros', processZeros],
]);

export function processSpecialFunctionCall(token, result, cachedParseTree, settings) {
	if (nameToFunctionMap.has(token.val)) {
		if (false === nameToFunctionMap.get(token.val)(token, result, cachedParseTree, settings))
			return false;
		return true; // indicate processed.
	}
	return false;
};