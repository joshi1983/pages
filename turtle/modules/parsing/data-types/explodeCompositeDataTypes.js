import { SetUtils } from '../../SetUtils.js';

// Breaks up data types that might contain others.
// For example, color is broken into colorlist, colorstring, and int.
//
// Note that the resulting set might be a superset of the input set.
// For example, cproc and colorstring intersect so cproc will be 
// split into cproc and colorstring.
//
// types assumed to be a Set of DataType instances
export function explodeCompositeDataTypes(types) {
	const result = new Set();
	for (let type of types) {
		if (type.isUnionOfSubtypes()) {
			SetUtils.addAll(result, type.constructor.getSubtypeSet());
		}
		else
			result.add(type);
	}
	return result;
}