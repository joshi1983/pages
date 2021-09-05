import { AlphaColour } from '../../AlphaColour.js';
import { ColorStringType } from './ColorStringType.js';
import { DataType } from './DataType.js';

async function asyncInit() {
	await AlphaColour.asyncInit();
	await ColorStringType.asyncInit();
}
const initPromise = asyncInit();
const colorString = new ColorStringType();

/*
Represents the intersection of alphacolor and string but excludes every value from colorstring.
The set of all valid HTML colour hex codes that are 4 or 8 digits long.
*/
export class AlphaColorStringType extends DataType {
	static asyncInit() {
		return initPromise;
	}

	constructor() {
		super('alphacolorstring');
		this.mayBeCompatibleWithValue = AlphaColorStringType.mayBeCompatibleWithValue;
	}

	// Unlike mayBeCompatibleWith, isDefinitelyCompatibleWith returns false 
	// if we can't rule out incompatiblity.
	static isDefinitelyCompatibleWith(token) {
		if (ColorStringType.isDefinitelyCompatibleWith(token))
			return true;
		if (token.isStringLiteral())
			return AlphaColour.isValidAlphaColourString(token.val);
		return false;
	}

	isProperSubsetOf(otherType) {
		if (otherType.name === 'string') {
			if (otherType.minLen > 5)
				return false; // '#8123' is a an alphacolorstring that would not be in string(minlen=6). 

			return true;
		}
		return 'alphacolor' === otherType.name;
	}

	mayBeCompatibleWith(token) {
		if (token.isStringLiteral())
			return AlphaColour.isValidAlphaColourString(token.val);
		return colorString.mayBeCompatibleWith(token);
	}

	static mayBeCompatibleWithValue(val) {
		return typeof val === 'string' && AlphaColour.isValidAlphaColourString(val);
	}

	getIntersectionWith(otherType) {
		if (['alphacolor', 'alphacolorstring', 'string'].indexOf(otherType.name) !== -1)
			return this;
		return null;
	}

	intersectsWith(otherType) {
		return ['alphacolor', 'alphacolorstring', 'string'].indexOf(otherType.name) !== -1;
	}
}